  import axios from 'axios';

  export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: { 'Content-Type': 'application/json' },
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // ⭐ Sesión caducada o cuenta desactivada: antes las pantallas se quedaban vacías.
  // Ante un 401 (fuera de login/registro) se borra la sesión y se vuelve al login con aviso.
  let redirigiendo = false;
  api.interceptors.response.use(
    (res) => res,
    (error) => {
      const status = error?.response?.status;
      const url: string = error?.config?.url ?? '';
      if (status === 401 && typeof window !== 'undefined' && !url.startsWith('/auth/')) {
        const teniaSesion = !!localStorage.getItem('token');
        if (teniaSesion && !redirigiendo) {
          redirigiendo = true;
          localStorage.removeItem('token');
          localStorage.removeItem('oplora-usuario');
          document.cookie = 'token=; path=/; max-age=0';
          delete api.defaults.headers.common['Authorization'];
          const m = error?.response?.data?.message;
          try {
            sessionStorage.setItem(
              'oplora-aviso-login',
              typeof m === 'string' && /desactivada|contraseña ha cambiado/i.test(m) ? m : 'Tu sesión ha caducado. Vuelve a entrar.',
            );
          } catch { /* sin sessionStorage */ }
          if (!window.location.pathname.startsWith('/app/login')) {
            window.location.href = '/app/login';
          } else {
            redirigiendo = false;
          }
        }
      }
      // ⭐ «Esto es de OPLORA»: si el servidor dice que hace falta suscripción (acabada la prueba,
      // solo el Tema 1), se abre la hoja de planes. Una petición puede pedir que no se abra
      // (sinHojaSuscripcion) si su pantalla ya lo explica.
      // ⭐ Avisos automáticos del servidor en inglés («Internal server error», «Forbidden resource»…): se
      // quitan para que cada pantalla enseñe el suyo en español
      const enIngles = error?.response?.data?.message;
      if (typeof enIngles === 'string' && /^(internal server error|forbidden|unauthorized$|not found$|bad request|cannot (get|post|patch|put|delete) |unexpected |validation failed)/i.test(enIngles)) {
        error.response.data = { ...error.response.data, message: undefined };
      }
      if (error?.response && (status === 413 || /^(file too large|request entity too large)/i.test(String(enIngles ?? '')))) {
        error.response.data = { message: 'El archivo pesa demasiado.' };
      }
      if (status === 429 && error.response) {
        // ⭐ Antes salía «ThrottlerException: Too Many Requests»
        error.response.data = { message: 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.' };
      }
      if (status === 403 && typeof window !== 'undefined') {
        const m = error?.response?.data?.message;
        if (typeof m === 'string' && m.startsWith('{')) {
          try {
            const d = JSON.parse(m);
            // ⭐ Las pantallas enseñan `message`: se deja el texto y el motivo va aparte (antes se
            // llegaba a leer {"motivo":"requiere_suscripcion",…})
            error.response.data = { ...error.response.data, message: d?.mensaje ?? 'Esto está incluido en OPLORA.', motivo: d?.motivo };
            if (!(error?.config as any)?.sinHojaSuscripcion && (d?.motivo === 'requiere_suscripcion' || d?.motivo === 'tema_bloqueado')) {
              window.dispatchEvent(new CustomEvent('oplora:suscripcion', { detail: d }));
            }
          } catch { /* no es JSON */ }
        }
      }
      return Promise.reject(error);
    },
  );

  // Tipos
  export interface Oposicion {
    id: string;
    nombre: string;
    cuerpo?: string;
    administracion?: string;
    ministerio?: string;
    activa: boolean;
    creadoEn: string;
    totalConvocatorias?: number;
    totalLeyes?: number;
  }

  export interface Convocatoria {
    id: string;
    anyo: number;
    plazas?: number;
    estado: 'activa' | 'cerrada' | 'borrador';
    fechaExamen?: string;
    urlOficial?: string;
    urlOficialNoAplica?: boolean;
    referenciaBoe?: string;
    plazoInscripcionInicio?: string;
    plazoInscripcionFin?: string;
    documentos?: DocumentoConvocatoria[];
  }

  export interface DocumentoConvocatoria {
    id: string;
    titulo: string;
    tipo: string;
    subtipo?: string;
    urlPdf: string;
    procesado: boolean;
    detectadoEn: string;
  }