import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { AllowedEditorOrigins } from './plugins/horizons-runtime/editor-origins.js';
import horizonsRuntimePlugin from './plugins/horizons-runtime/vite-plugin-horizons-runtime.js';
import sessionJournalPlugin from './plugins/session-journal/vite-plugin-session-journal.js';
import editModeDevPlugin from './plugins/visual-editor/vite-plugin-edit-mode.js';
import inlineEditPlugin from './plugins/visual-editor/vite-plugin-react-inline-editor.js';
import devHeadersPlugin from './plugins/vite-plugin-dev-headers.js';
import horizonsLoggerPlugin from './plugins/vite-plugin-horizons-logger.js';
import iframeRouteRestorationPlugin from './plugins/vite-plugin-iframe-route-restoration.js';
import pocketbaseAuthPlugin from './plugins/vite-plugin-pocketbase-auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.resolve(__dirname, '../..');
const isDev = process.env.NODE_ENV !== 'production';

/**
 * Commits de borde de un clon superficial (Vercel clona con poca historia). Un
 * archivo que no cambió dentro de esa historia aparece como «creado» en el commit
 * de borde: esa fecha es falsa y no se usa.
 */
function commitsDeBorde(): Set<string> {
	try {
		const archivo = execFileSync('git', ['rev-parse', '--git-path', 'shallow'], {
			cwd: __dirname,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		}).trim();
		return new Set(readFileSync(path.resolve(__dirname, archivo), 'utf8').split(/\s+/).filter(Boolean));
	} catch {
		return new Set();
	}
}

const BORDE = commitsDeBorde();

/**
 * Fecha (AAAA-MM-DD) del último commit que tocó estas rutas. Vacía si git no está
 * o si la única fecha disponible es la del borde de un clon superficial: en ese
 * caso cada página usa la fecha de revisión que declara su contenido.
 */
function fechaDeCambio(rutas: string[]): string {
	try {
		const salida = execFileSync('git', ['log', '-1', '--format=%H %cs', '--', ...rutas], {
			cwd: __dirname,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		}).trim();
		const [hash, fecha] = salida.split(' ');
		if (hash && !BORDE.has(hash) && /^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')) return fecha as string;
	} catch {
		// Sin git: sin fecha.
	}
	return '';
}

/** Fecha del último cambio de cada archivo de contenido (`guias`, `laboral`, …). */
function fechasDelContenido(): Record<string, string> {
	const dir = path.join(__dirname, 'src/content');
	const fechas: Record<string, string> = {};
	for (const archivo of readdirSync(dir)) {
		const nombre = archivo.match(/^(.+)\.server\.ts$/)?.[1];
		if (!nombre) continue;
		const fecha = fechaDeCambio([`src/content/${archivo}`]);
		if (fecha) fechas[nombre] = fecha;
	}
	return fechas;
}

export default defineConfig({
	define: {
		__FECHA_CONTENIDO__: JSON.stringify(fechaDeCambio(['src/content'])),
		__FECHAS_CONTENIDO__: JSON.stringify(fechasDelContenido()),
		__FECHA_PORTADA__: JSON.stringify(fechaDeCambio(['src/routes/home.tsx', 'src/components', 'src/constants'])),
	},
	server: {
		port: 3000,
		host: '::',
		cors: { origin: AllowedEditorOrigins },
		headers: {
			'Cross-Origin-Embedder-Policy': 'credentialless',
		},
		allowedHosts: ['.app-preview.com', '.app-preview.io'],
		fs: {
			strict: true,
			allow: [__dirname, path.join(monorepoRoot, 'node_modules')],
		},
	},
	preview: {
		port: 3000,
		host: '::',
		allowedHosts: ['.app-preview.com', '.app-preview.io'],
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	plugins: [
		horizonsLoggerPlugin(),
		...(isDev
			? [
				inlineEditPlugin(),
				editModeDevPlugin(),
				iframeRouteRestorationPlugin(),
				pocketbaseAuthPlugin(),
				sessionJournalPlugin(),
			]
			: []),
		horizonsRuntimePlugin(),
		devHeadersPlugin(),
		reactRouter(),
	],
});
