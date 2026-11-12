// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';

// QuickWork: Astro con islas de React.
// output: 'server' porque el login, los paneles por rol y Stripe necesitan servidor.
// El adaptador de Node sirve para correrlo local o en un VPS; para Vercel o Netlify
// solo se cambia el adaptador (@astrojs/vercel o @astrojs/netlify).
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  server: { port: 4321 },
});
