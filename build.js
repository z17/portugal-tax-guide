import { posix } from 'node:path';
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
    const routes = new Map();
    for (const lang of ['ru', 'en']) {
        for (const file of readdirSync('articles/' + lang)) {
            if (!file.endsWith('.md')) continue;
            const slug = file.slice(0, -3);
            if (!/^[a-z0-9_-]+$/.test(slug)) throw new Error('Invalid slug: ' + slug);
            const prefix = lang === 'en' ? 'en/' : '';
            routes.set(lang + '/' + file, prefix + (slug === 'home' ? '' : slug + '/'));
        }
        if (!routes.has(lang + '/home.md')) throw new Error('Missing articles/' + lang + '/home.md');
    }
    const output = new Map();
    for (const [page, route] of routes) {
        const [lang, file] = page.split('/');
        const english = lang === 'en';
        const source = read('articles/' + page).trim();
        const heading = source.match(/^(#+)\s+(.+)$/m);
        if (!heading) throw new Error('Missing title: ' + page);
        const content = marked.parse(source, {
            walkTokens(token) {
                if (token.type === 'link' && token.href.endsWith('.md') && !token.href.includes(':') && !token.href.startsWith('/')) {
                    const target = posix.join(lang, token.href);
                    if (!routes.has(target)) throw new Error(page + ': unknown article ' + token.href);
                    token.href = base + routes.get(target);
                }
                if (token.type === 'image' && token.href.startsWith('img/')) token.href = base + token.href;
            }
        });
        const title = page === 'ru/home.md' ? 'Налоги в Португалии' : heading[2].trim();
        const data = {
            base, content,
            title: escape(page === 'en/home.md' ? title : title + ' - Portugal Tax Guide'),
            lang,
            home: english ? base + 'en/' : base,
            homeLabel: english ? 'Home' : 'Главная',
            ru: english ? `<a href="${base}${routes.get('ru/' + file) ?? ''}" hreflang="ru" lang="ru">RU</a>` : '<span aria-current="true">RU</span>',
            en: '<button type="button" disabled title="Перевод статьи пока недоступен">EN</button>'
        };
        if (routes.has('en/' + file)) data.en = `<a href="${base}${routes.get('en/' + file)}" hreflang="en" lang="en">EN</a>`;
        if (english) data.en = '<span aria-current="true">EN</span>';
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
