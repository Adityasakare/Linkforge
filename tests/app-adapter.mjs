import { createServer } from 'node:http';

const modulePath = process.env.LINKFORGE_APP_MODULE;

export const appAvailable = Boolean(modulePath);

export async function startApp() {
  if (!modulePath) return null;

  const loaded = await import(modulePath);
  const app = loaded.default?.app ?? loaded.default ?? loaded.app ?? loaded.server;
  if (typeof app !== 'function') {
    throw new TypeError(
      'LINKFORGE_APP_MODULE must default-export an Express-compatible app function',
    );
  }

  const server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
  };
}
