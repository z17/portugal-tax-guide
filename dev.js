import { createServer } from 'vite';
import { resolve, relative } from 'node:path';
import { build } from './build.js';

build(true);
const server = await createServer({
    root: '.preview',
    appType: 'mpa',
    server: { port: 8000, host: '127.0.0.1' }
});
const inputs = ['articles', 'img', 'icon.png', 'template.html', 'styles.css'];
server.watcher.add(inputs.map(input => resolve(input)));
let timer;
server.watcher.on('all', (_, path) => {
    const file = relative(process.cwd(), path);
    if (!inputs.some(input => file === input || file.startsWith(input + '/'))) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
        try {
            build(true);
            server.ws.send({ type: 'full-reload' });
        } catch (error) {
            console.error(error);
        }
    }, 100);
});
await server.listen();
server.printUrls();
