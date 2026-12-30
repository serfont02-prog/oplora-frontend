'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from './api';

type TipoAdministracion = 
  | 'estado'
  | 'ccaa'
  | 'local'
  | 'empresa_publica';

  interface ConvocatoriaActiva {
  id: string;
  anyo: number;
  estado: string;
  plazas?: number;
}

interface Usuario {
  id: string;
  email: string;
  emailVerificado?: boolean; // ⭐ hace falta para pagar
  nombre: string;
  apellidos?: string;
  rol: string;
  tipoAvatar?: 'oplo' | 'foto';
  avatarUrl?: string | null;
  copaLiga?: { color: string; veces: number; total: number } | null; // Liga Oplora
  nick?: string;

  //¿Completo en onboarding general
  onboardingGeneralCompletado?: boolean;


  // Datos de progreso
  estado: string;          // "nuevo" | "iniciado" | "activo"
  rachaActual: number;

  // Onboarding
  objetivo?: string;
  tiempoDisponible?: string;

  // Oposición activa
  oposicionActiva?: {
    id: string;
    nombre: string;
    subgrupo: string;
    turno: string;
    tipoAdministracion: TipoAdministracion;
    puntos: number;
    nivel: number;
    convocatoriaActiva?: ConvocatoriaActiva | null;
    nivelExperiencia?: number;
  };

  // Suscripción del usuario
  suscripcion?: string;    // "gratuito", o distinto si el admin ha regalado el acceso (ver lib/acceso.ts)
}


interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  login: (email: string, password: string) => Promise<any>;
  registro: (datos: any) => Promise<any>;
  logout: () => void;
  cargando: boolean;
  actualizarUsuario: (data: Partial<Usuario>) => void; 
  /** Vuelve a pedir el usuario al servidor (puntos, nivel, racha…). */
  refrescarUsuario: () => Promise<void>;
  /** Tras cambiar la contraseña, el servidor da una sesión nueva (las demás se cierran). */
  cambiarToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ⭐ Copia del usuario en el móvil para entrar al momento: al abrir la app se enseña el inicio con
// lo guardado y la sesión se comprueba por detrás (si ha caducado, se va al login como siempre).
const CLAVE_USUARIO = 'oplora-usuario';
function leerUsuarioGuardado(): Usuario | null {
  try {
    const t = localStorage.getItem(CLAVE_USUARIO);
    return t ? (JSON.parse(t) as Usuario) : null;
  } catch {
    return null;
  }
}
function guardarUsuario(u: Usuario | null) {
  try {
    if (u) localStorage.setItem(CLAVE_USUARIO, JSON.stringify(u));
    else localStorage.removeItem(CLAVE_USUARIO);
  } catch { /* sin almacenamiento: solo se pierde la entrada rápida */ }
}

// ⭐ La cookie solo sirve para que proxy.ts sepa que hay sesión. Antes se escribía una vez, al
// iniciar sesión, y a los 7 días la app instalada pedía entrar de nuevo aunque la sesión siguiera
// viva. Ahora se renueva cada vez que el servidor confirma la sesión.
const DIAS_COOKIE = 30;
function ponerCookieSesion(token: string) {
  const segura = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `token=${token}; path=/; max-age=${DIAS_COOKIE * 24 * 60 * 60}; SameSite=Lax${segura}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // ⭐ Al cambiar de cuenta se vacía la caché de datos: muchas consultas no llevan el usuario en su
  // clave y la cuenta siguiente veía durante unos segundos notas y datos de la anterior.
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  const actualizarUsuario = (data: Partial<Usuario>) => {
    setUsuario((prev) => (prev ? { ...prev, ...data } : prev));
  };

  // ⭐ Los puntos, el nivel y la racha cambian al estudiar: Inicio y Perfil los piden al entrar
  // (antes no se actualizaban hasta recargar la app).
  const refrescarUsuario = useCallback(async () => {
    try {
      const { data } = await api.get('/usuarios/me');
      setUsuario((prev) => (prev && prev.id === data.id ? { ...prev, ...data } : prev));
    } catch { /* se queda con lo que había */ }
  }, []);

  // Cada vez que cambian los datos del usuario se actualiza la copia guardada.
  useEffect(() => {
    if (usuario) guardarUsuario(usuario);
  }, [usuario]);

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('token');

    if (!tokenGuardado) {
      guardarUsuario(null);
      setCargando(false);
      return;
    }

    setToken(tokenGuardado);
    api.defaults.headers.common['Authorization'] = `Bearer ${tokenGuardado}`;

    // Si ya había entrado antes en este móvil, se entra al momento con lo guardado.
    const guardado = leerUsuarioGuardado();
    if (guardado) {
      ponerCookieSesion(tokenGuardado); // si la sesión ya no vale, el 401 de abajo la borra
      setUsuario(guardado);
      setCargando(false);
    }

    api
      .get('/usuarios/me')
      .then((res) => {
        setUsuario(res.data);
        ponerCookieSesion(tokenGuardado);
      })
      .catch((err) => {
        const status = err?.response?.status;
        // Sin conexión o servidor caído con datos guardados: se sigue con ellos.
        if (guardado && (!status || status >= 500)) return;
        localStorage.removeItem('token');
        document.cookie = 'token=; path=/; max-age=0';
        guardarUsuario(null);
        setToken(null);
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);


  // ⭐ Si en otra pestaña se cierra la sesión o entra otra persona, esta se recarga: cada petición usa
  // la sesión guardada, así que lo que se escribiera aquí iba a la cuenta de la otra
  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key !== 'token' && e.key !== null) return;
      const idDe = (t: string | null) => { try { return JSON.parse(atob(t!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub ?? null; } catch { return null; } };
      const ahora = localStorage.getItem('token');
      if (idDe(ahora) !== idDe(e.oldValue) || !ahora) { window.location.reload(); return; }
      api.defaults.headers.common['Authorization'] = `Bearer ${ahora}`; // misma cuenta con sesión nueva
      setToken(ahora);
    };
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, []);

  // LOGIN
  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token } = res.data;

    localStorage.setItem('token', token);
    ponerCookieSesion(token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const perfil = await api.get('/usuarios/me');

    queryClient.clear();
    setToken(token);
    setUsuario(perfil.data);

    return { ...res.data, usuario: perfil.data };
  };

  // REGISTRO
  const registro = async (datos: any) => {
    const res = await api.post('/auth/registro', datos);
    const { token } = res.data;

    localStorage.setItem('token', token);
    ponerCookieSesion(token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const perfil = await api.get('/usuarios/me');

    queryClient.clear();
    setToken(token);
    setUsuario(perfil.data);

    return { ...res.data, usuario: perfil.data };
  };

  const cambiarToken = (nuevo: string) => {
    localStorage.setItem('token', nuevo);
    ponerCookieSesion(nuevo);
    api.defaults.headers.common['Authorization'] = `Bearer ${nuevo}`;
    setToken(nuevo);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('token');
    guardarUsuario(null);
    document.cookie = 'token=; path=/; max-age=0';
    delete api.defaults.headers.common['Authorization'];
    queryClient.clear();
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        login,
        registro,
        logout,
        cargando,
        actualizarUsuario, // ⭐ Ahora sí está expuesto
        refrescarUsuario,
        cambiarToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** ⭐ Pantalla de entrada: Inicio, o el paso del alta en el que se quedó. */
export function rutaInicial(u: { onboardingGeneralCompletado?: boolean; oposicionActiva?: { id: string } | null } | null | undefined): string {
  if (u?.onboardingGeneralCompletado) return '/app/dashboard';
  return u?.oposicionActiva?.id ? '/app/onboarding/experiencia' : '/app/onboarding/oposicion';
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
