import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// URL publique absolue du site, nécessaire aux balises Open Graph : les
// réseaux sociaux n'acceptent pas d'image en chemin relatif. Ordre de priorité :
// VITE_PUBLIC_SITE_URL, puis le domaine de production fourni par Vercel.
// Sans l'une ni l'autre, on retombe sur le chemin de base (aperçu dégradé).
function publicSiteUrl(env, base) {
  const explicit = String(env.VITE_PUBLIC_SITE_URL ?? '').trim();
  if (explicit) return explicit.endsWith('/') ? explicit : `${explicit}/`;
  const vercelDomain = process.env.VERCEL_ENV === 'production'
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_URL;
  if (vercelDomain) return `https://${vercelDomain}/`;
  return base;
}

// Remplace __SITE_URL__ dans les pages HTML (balises og:url, og:image…).
function siteUrlPlaceholder(env) {
  let siteUrl = '/';
  return {
    name: 'site-url-placeholder',
    configResolved(config) {
      siteUrl = publicSiteUrl(env, config.base);
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  return {
    plugins: [react(), siteUrlPlaceholder(env)],
    build: {
      rollupOptions: {
        input: {
          main: resolve(root, 'index.html'),
          admin: resolve(root, 'admin/index.html'),
        },
      },
    },
  };
});
