import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'browser');
const destination = process.argv[2] && resolve(process.argv[2]);
if (!destination || destination.startsWith(source + sep) || existsSync(destination)) {
 throw new Error('Usage: node scripts/build-site.mjs <new output directory outside browser/>');
}

const header = readFileSync(join(root, 'site-templates', 'header.html'), 'utf8').trim();
const footer = readFileSync(join(root, 'site-templates', 'footer.html'), 'utf8').trim();
const pages = readdirSync(source).filter(name => name.endsWith('.html'));
const guideBoard = readFileSync(join(source, 'photo-guides.html'), 'utf8');
const guideRows = [...guideBoard.matchAll(/<li data-category="([^"]+)"><a class="guide-row" href="([^"]+)"[^>]*>[\s\S]*?<strong data-en="([^"]+)">([^<]+)<\/strong>[\s\S]*?<\/li>/g)];
function renderRelatedGuides(category, page) {
 const guides = guideRows.filter(row => row[1] === category).slice(0, 5);
 if (guides.length !== 5) throw new Error('Expected five related guides in ' + page);
 const links = guides.map(([, , href, english, korean]) => {
  if (!pages.includes(href)) throw new Error('Missing guide ' + href + ' in ' + page);
  const alternate = pages.includes(href.replace(/\.html$/, '-en.html')) ? ' data-guide-translation' : '';
  return '<li><a href="' + href + '"' + alternate + ' data-en="' + english + '">' + korean + '</a></li>';
 });
 return '<section class="search-guides" aria-labelledby="related-guides"><h2 id="related-guides" data-en="Photo troubleshooting guides">사진 문제 해결 가이드</h2><ul>\n' + links.join('\n') + '\n</ul></section>';
}

const replaceMarkers = (html, name) => {
 const marker = /<!-- site-header width=(\d+) -->/g;
 const headers = [...html.matchAll(marker)];
 const footers = html.split('<!-- site-footer -->').length - 1;
 if (headers.length === 0 && footers === 0) return html;
 if (headers.length !== 1 || footers !== 1) throw new Error('Invalid site chrome markers in ' + name);

 const english = name.endsWith('-en.html');
 const alternate = english ? name.replace(/-en\.html$/, '.html') : name.replace(/\.html$/, '-en.html');
 const hasAlternate = pages.includes(alternate);
 let navigation = header.replace('{{contentWidth}}', headers[0][1]);
 navigation = navigation.replace(/(<div class="picmedic-navlinks">[\s\S]*?<\/div>)/, links =>
  links.replace(/<a href="([^"]+)"/g, (link, href) => href === name ? link + ' aria-current="page"' : link));
 if (hasAlternate) navigation = navigation.replace('id="settings"', 'id="settings" data-language-page="' + alternate + '"');
 if (english) navigation = navigation.replace('aria-label="주 메뉴"', 'aria-label="Main navigation"');
 const localize = markup => english
  ? markup.replace(/ data-en="([^"]+)"([^>]*)>[^<]*/g, (_, label, attrs) => attrs + '>' + label)
  : markup;
 return html.replace(marker, () => localize(navigation)).replace('<!-- site-footer -->', () => localize(footer))
  .replace(/<!-- related-guides category=([a-z]+) -->/g, (_, category) => renderRelatedGuides(category, name));
};

const rendered = pages.map(name => [name, replaceMarkers(readFileSync(join(source, name), 'utf8'), name)]);
cpSync(source, destination, { recursive: true, force: false, errorOnExist: true });
for (const [name, html] of rendered) writeFileSync(join(destination, name), html);
console.log('Built ' + rendered.length + ' pages in ' + destination);
