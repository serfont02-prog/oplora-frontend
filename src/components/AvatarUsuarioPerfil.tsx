import { OploRedondo } from '@/components/OploRedondo';
import { CopaEnAvatar } from '@/components/liga/ligaUtils';

// ⭐ Muestra además la copa de la Liga Oplora (usuario.copaLiga) si la tiene.
// El contenedor no debe recortar (overflow visible) para que se vea la copa.
export function AvatarPerfil({ usuario, size = 44, conCopa = true }: { usuario: any; size?: number; conCopa?: boolean }) {
  const foto = usuario?.tipoAvatar === 'foto' && usuario?.avatarUrl ? usuario.avatarUrl : null;

  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size }}>
      {foto
        ? <img src={foto} alt="Avatar" style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%' }} />
        : <OploRedondo nivel={usuario?.oposicionActiva?.nivel ?? 1} size={size} />}
      {conCopa && <CopaEnAvatar copa={usuario?.copaLiga} size={size} />}
    </span>
  );
}
