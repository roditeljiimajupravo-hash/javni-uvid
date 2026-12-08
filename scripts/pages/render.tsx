import ArchiveLayout from '../../components/archive-layout';
import Home from '../../app/page';
import Institutions from '../../app/institucije/page';
import About from '../../app/o-arhivi/page';
import Contribute from '../../app/doprinesi/page';
import Missing from '../../app/not-found';
import Case from '../../app/predmet/[id]/page';
import { records } from '../../lib/arhiva';

export async function archivePage(path: string, query: URLSearchParams) {
  const searchParams = Promise.resolve(Object.fromEntries(query));
  let title = 'Javni uvid — zahtevi i odgovori institucija';
  let content;
  switch (path) {
    case '/':
      content = await Home({ searchParams });
      break;
    case '/institucije':
      title = 'Institucije · Javni uvid';
      content = await Institutions({ searchParams });
      break;
    case '/o-arhivi':
      title = 'Izvori i obuhvat · Javni uvid';
      content = <About />;
      break;
    case '/doprinesi':
      title = 'Predloži dokument · Javni uvid';
      content = <Contribute />;
      break;
    default: {
      const record = records.find(item => path === '/predmet/' + item.id);
      if (record) {
        title = record.title + ' · Javni uvid';
        content = await Case({ params: Promise.resolve({ id: record.id }) });
      } else {
        title = 'Stranica nije pronađena · Javni uvid';
        content = <Missing />;
      }
    }
  }
  return { title, content: <ArchiveLayout>{content}</ArchiveLayout> };
}
