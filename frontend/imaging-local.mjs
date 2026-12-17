import { createServer } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const origin = 'http://127.0.0.1:5187';
let pending;
const server = await createServer({
  configFile: false, envFile: false, mode: 'imaging', root: here('./'),
  server: { host: '127.0.0.1', port: 5187, strictPort: true, cors: false },
  resolve: { alias: { '@': here('./src') } },
  plugins: [react(), {
    name: 'local-registry',
    configureServer(vite) {
      vite.middlewares.use('/__imaging', async (req, res) => {
        if (req.method !== 'GET' || req.headers.host !== '127.0.0.1:5187' ||
            req.headers['x-atlas-local'] !== '1' ||
            (req.headers.origin && req.headers.origin !== origin)) {
          res.writeHead(403).end();
          return;
        }
        try {
          pending ??= promisify(execFile)('python', ['-I', '-X', 'utf8', here('../scripts/imaging_registry.py'), '--hub', '--scope', 'all'],
            { windowsHide: true, timeout: 60000, maxBuffer: 64000000 }).finally(() => { pending = undefined; });
          const { stdout } = await pending;
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(stdout);
        } catch {
          res.writeHead(503).end();
        }
      });
    },
  }],
});
await server.listen();
console.log(origin + '/directory?domain=imaging-datasets');
