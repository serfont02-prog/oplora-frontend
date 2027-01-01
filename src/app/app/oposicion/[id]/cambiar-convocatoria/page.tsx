'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { BG_NEUTRAL as BG_APP, TEXT_MUTED } from '@/styles/tokens';
import { conPuntos } from '@/lib/niveles';
import CabeceraPractica from '@/components/entrenamiento/CabeceraPractica';
import CargaEsqueleto from '@/components/marca/CargaEsqueleto';
import ErrorCarga from '@/components/ui/ErrorCarga';

const TEXT_PRIMARY = 'var(--hx-111827)';

export default function CambiarConvocatoriaPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { actualizarUsuario } = useAuth();
  const oposicionId = params.id as string;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['convocatorias-disponibles', oposicionId],
    queryFn: async () => {
      const res = await api.get(`/usuarios/convocatorias-disponibles/${oposicionId}`);
      return res.data;
    },
  });

  const cambiar = useMutation({
    mutationFn: async (convocatoriaId: string) => {
      await api.post('/usuarios/cambiar-convocatoria', { oposicionId, convocatoriaId });
    },
    onSuccess: async () => {
      const me = await api.get('/usuarios/me');
      actualizarUsuario(me.data); // ⭐ refresca el objeto usuario completo, incluida su convocatoria activa
      queryClient.invalidateQueries();
      router.push('/app/dashboard');
    },
  });

  if (isLoading) return <CargaEsqueleto variante="ficha" fondo={BG_APP} texto="Cargando convocatorias" />;
  if (isError && !data) return <ErrorCarga pantalla fondo={BG_APP} onReintentar={() => refetch()} />;

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 40 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem' }}>

        <div style={{ marginBottom: 18 }}>
          <CabeceraPractica eyebrow="Convocatoria" titulo="Elige tu convocatoria" onVolver={() => router.back()} />
        </div>

        {cambiar.isError && (
          <div role="alert" style={{ background: 'var(--hx-fef2f2)', color: 'var(--hx-b91c1c)', borderRadius: 12, padding: '10px 14px', fontSize: 13, marginBottom: 10 }}>
            {[(cambiar.error as any)?.response?.data?.message].flat()[0] ?? 'No se ha podido cambiar. Inténtalo de nuevo.'}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data?.disponibles?.map((c: any) => {
            const esActual = c.id === data.actual?.id;
            return (
              <button
                key={c.id}
                onClick={() => !esActual && cambiar.mutate(c.id)}
                disabled={esActual || cambiar.isPending}
                style={{
                  width: '100%', textAlign: 'left', padding: '14px 16px',
                  background: 'var(--c-superficie)', border: esActual ? '2px solid var(--hx-1f7cff)' : '1px solid var(--hx-f1f5f9)',
                  borderRadius: 14, cursor: esActual ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: TEXT_PRIMARY }}>Convocatoria {c.anyo}</div>
                  <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 2 }}>
                    {[c.plazas ? `${conPuntos(c.plazas)} plazas` : null, c.estado === 'activa' ? 'Activa' : null].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {esActual && <CheckCircle2 size={18} color="var(--hx-1f7cff)" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}