import { posix } from 'node:path';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const languages = ['ru', 'en'];
const site = 'https://z17.github.io/portugal-tax-guide/';
const read = file => readFileSync(file, 'utf8');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function renderArticle(source, page, routes, base) {
    const lang = posix.dirname(page);
    return marked.parse(source, {
        walkTokens(token) {
            if (token.type === 'image' && token.href.startsWith('img/')) token.href = base + token.href;
            if (token.type !== 'link' || !token.href.endsWith('.md')) return;
            if (token.href.includes(':') || token.href.startsWith('/')) return;
            const target = routes.get(posix.join(lang, token.href));
            if (!target) throw new Error(page + ': unknown article ' + token.href);
            token.href = base + target;
        }
    });
}

export function build(dev = false) {
    const base = dev ? '/' : new URL(site).pathname;
    const dir = dev ? '.preview' : 'dist';
    const template = read('template.html');
    const routes = new Map();
    for (const lang of languages) {
        for (const file of readdirSync('articles/' + lang)) {
            if (!file.endsWith('.md')) continue;
            const slug = file.slice(0, -3);
            if (!/^[a-z0-9_-]+$/.test(slug)) throw new Error('Invalid slug: ' + slug);
            routes.set(lang + '/' + file, lang + '/' + (slug === 'home' ? '' : slug + '/'));
        }
        if (!routes.has(lang + '/home.md')) throw new Error('Missing articles/' + lang + '/home.md');
    }
    const output = new Map();
    output.set('', read('index.html').replace('{{base}}', base));
    for (const [page, route] of routes) {
        const [lang, file] = page.split('/');
        const english = lang === 'en';
        const source = read('articles/' + page).trim();
        const heading = source.match(/^#+[ \t]+(.+)$/m)?.[1].trim();
        if (!heading) throw new Error('Missing title: ' + page);
        const title = page === 'ru/home.md' ? 'Налоги в Португалии' : heading;
        const data = {
            base, lang,
            content: renderArticle(source, page, routes, base),
            title: escape(page === 'en/home.md' ? title : title + ' - Portugal Tax Guide'),
            home: base + lang + '/',
            homeLabel: english ? 'Home' : 'Главная',
        };
        for (const target of languages) {
            const label = target.toUpperCase();
            const translation = routes.get(target + '/' + file);
            if (target === lang) data[target] = `<span aria-current="true">${label}</span>`;
            else if (translation) data[target] = `<a href="${base}${translation}" hreflang="${target}" lang="${target}">${label}</a>`;
            else data[target] = `<button type="button" disabled title="${english ? 'Translation unavailable' : 'Перевод статьи пока недоступен'}">${label}</button>`;
        }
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
