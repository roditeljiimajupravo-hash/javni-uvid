import { renderToString } from 'react-dom/server';
import { archivePage } from './render';
export async function staticPage(path: string) {
  const { title, content } = await archivePage(path, new URLSearchParams());
  return { title, html: renderToString(content) };
}
