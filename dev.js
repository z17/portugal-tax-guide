import { createServer } from 'vite';
import { resolve } from 'node:path';
import { build } from './build.js';

build(true);
const server = await createServer({
    root: '.preview',
    appType: 'mpa',
    server: {
        port: 8000,
        host: '127.0.0.1',
        watch: { ignored: /[\\/]\.preview([\\/]|$)/ }
    }
});
const inputs = ['articles', 'img', 'icon.png', 'index.html', 'template.html', 'styles.css'];
server.watcher.add(inputs.map(input => resolve(input)));
let timer;
server.watcher.on('all', () => {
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
