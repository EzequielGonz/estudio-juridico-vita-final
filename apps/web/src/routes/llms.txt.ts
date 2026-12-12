import type { Route } from './+types/llms.txt';
import { publicOrigin } from '@/lib/site-origin.server';
import { armarLlms, type GrupoLlms } from '@/lib/llms';
import { llmsGroups } from '@/content/index.server';
import { FIRM_LONG_NAME, PHONE } from '@/constants/brand';
import { GUIAS_META, HOME_META, PRIVACIDAD_META } from '@/lib/paginas-meta';

/** Título de cada silo en el llms.txt. */
const TITULO_SILO: Record<string, string> = {
	transito: 'Accidentes de tránsito en CABA y GBA',
	laboral: 'Accidentes laborales y reclamos a la ART',
	guias: 'Guías sobre accidentes de tránsito y laborales',
};

/**
 * `/llms.txt` armado desde el mismo contenido que el sitemap (T-26): las mismas
 * URL, con su title y su description completos. Reemplaza al archivo fijo que
 * estaba en `public/` (archivado en `archivo/llms-fijo/`).
 */
export async function loader({ request }: Route.LoaderArgs) {
	const origen = publicOrigin(request);
	const silos = llmsGroups();
	const grupos: GrupoLlms[] = [
		{ titulo: 'El estudio', entradas: [{ path: '/', ...HOME_META }] },
		...silos.map(({ silo, entradas }) => ({
			titulo: TITULO_SILO[silo] ?? silo,
			entradas: silo === 'guias' ? [...entradas, { path: '/guias', ...GUIAS_META }] : entradas,
		})),
		{ titulo: 'Legales', entradas: [{ path: '/privacidad', ...PRIVACIDAD_META }] },
	];
	const texto = armarLlms(
		origen,
		{
			nombre: FIRM_LONG_NAME,
			resumen:
				'Estudio jurídico especializado en accidentes de tránsito (CABA y GBA) y accidentes laborales y reclamos a la ART (todo el país). Orientación profesional sin promesas de resultado.',
			contacto: `WhatsApp ${PHONE}`,
		},
		grupos,
	);
	return new Response(texto, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
