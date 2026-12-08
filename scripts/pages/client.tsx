import { createRoot, hydrateRoot } from 'react-dom/client';
import { GET } from '../../app/api/indeks/route';
import { archivePage } from './render';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
const path = window.location.pathname.slice(base.length).replace(/\/$/, '') || '/';

async function downloadCsv(url: string) {
  const csv = await GET(new Request(url));
  const objectUrl = URL.createObjectURL(await csv.blob());
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'javni-uvid-dokumenti.csv';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
}
document.addEventListener('click', event => {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (link && link.origin === location.origin && link.pathname.replace(/\/$/, '') === base + '/api/indeks') {
    event.preventDefault();
    void downloadCsv(link.href);
  }
});

async function openPage() {
  if (path === '/api/indeks') {
    const link = document.getElementById('csv-link') as HTMLAnchorElement | null;
    if (link) link.href = location.href;
    await downloadCsv(location.href);
    return;
  }
  const element = document.getElementById('archive');
  if (!element) return;
  const { title, content } = await archivePage(path, new URLSearchParams(location.search));
  document.title = title;
  if (location.search) {
    const { flushSync } = await import('react-dom');
    const root = createRoot(element);
    flushSync(() => root.render(content));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else {
    hydrateRoot(element, content);
  }
}
void openPage();
