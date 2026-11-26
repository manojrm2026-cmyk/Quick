import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function localApiDevPlugin() {
  return {
    name: 'quick-local-api-dev',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!(k in process.env)) process.env[k] = v;
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();

        const routePath = req.url.split('?')[0].replace(/^\/api\//, '');
        const filePath = path.resolve(process.cwd(), 'api', `${routePath}.js`);

        try {
          const mod = await import(`${pathToFileURL(filePath).href}?t=${Date.now()}`);
          const handler = mod.default;

          // Parse JSON body for non-webhook endpoints
          if (req.method !== 'GET' && !routePath.endsWith('webhook')) {
            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const raw = Buffer.concat(chunks).toString('utf8');
            req.body = raw ? JSON.parse(raw) : {};
          }

          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (payload) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(payload));
            return res;
          };

          await handler(req, res);
        } catch (err) {
          res.statusCode = err.code === 'ERR_MODULE_NOT_FOUND' ? 404 : 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || 'API error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiDevPlugin()],
  server: {
    port: 5173,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
  },
});
