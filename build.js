import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const site = 'https://z17.github.io/portugal-tax-guide/';
const read = file => readFileSync(file, 'utf8');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function build(dev = false) {
    const base = dev ? '/' : new URL(site).pathname;
    const dir = dev ? '.preview' : 'dist';
    const template = read('template.html');
    const pages = readdirSync('articles').filter(name => name.endsWith('.md'))
        .map(name => name.slice(0, -3));
    if (!pages.includes('home')) throw new Error('Missing articles/home.md');
    const routes = new Map(pages.map(page => {
        if (!/^[a-z0-9_-]+$/.test(page)) throw new Error('Invalid slug: ' + page);
        return [page, page === 'home' ? '' : page + '/'];
    }));
    const output = new Map();
    for (const [page, route] of routes) {
        const source = read('articles/' + page + '.md').trim();
        const heading = source.match(/^(#+)\s+(.+)$/m);
        if (!heading) throw new Error('Missing title: ' + page);
        const content = marked.parse(source, {
            walkTokens(token) {
                if (token.type === 'link' && token.href.startsWith('?page=')) {
                    const slug = token.href.slice(6);
                    if (!routes.has(slug)) throw new Error(page + ': unknown page ' + slug);
                    token.href = base + routes.get(slug);
                }
                if (token.type === 'image' && token.href.startsWith('img/')) token.href = base + token.href;
            }
        });
        const title = route ? heading[2].trim() + ' — Portugal Tax Guide' : 'Налоги в Португалии — Portugal Tax Guide';
        const data = {
            base, title: escape(title),
            content
        };
        output.set(route, template.replace(/{{(\w+)}}/g, (_, key) => data[key]));
    }

    rmSync(dir, { recursive: true, force: true });
    for (const [route, html] of output) {
        mkdirSync(dir + '/' + route, { recursive: true });
        writeFileSync(dir + '/' + route + 'index.html', html);
    }
    for (const file of ['styles.css', 'icon.png', 'img', ...readdirSync('.').filter(f => /^google\w+\.html$/.test(f))]) {
        cpSync(file, dir + '/' + file, { recursive: true });
    }
    const urls = [...routes.values()].map(route => '  <url><loc>' + site + route + '</loc></url>');
    writeFileSync(dir + '/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n'));
}

if (import.meta.main) build();
