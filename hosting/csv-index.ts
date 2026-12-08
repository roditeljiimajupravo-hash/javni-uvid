import { filterRecords, fold, type ArchiveRecord } from '../lib/arhiva';

const header = ['Predmet', 'Institucija', 'Vrsta institucije', 'Mesto', 'Tema', 'Godina',
  'Datum zahteva ili zapisa', 'Datum odgovora', 'Vrsta dokumenta', 'Dokument', 'Format',
  'Preuzimanje', 'Izvor predmeta', 'Izvor datoteke'];

function csv(values: (string | number)[]) {
  return values.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',') + '\r\n';
}

function entry(record: ArchiveRecord) {
  const filters = { institucija: record.institution, vrsta: record.kind, mesto: record.city,
    tema: record.topic, godina: String(record.year) };
  const text = fold([record.title, record.institution, record.city, record.kind, record.topic,
    record.summary, record.publisher, record.year, ...record.files.map(file => file.title)].join(' '));
  const rows = record.files.map(file => csv([record.title, record.institution, record.kind,
    record.city, record.topic, record.year, record.date || '', record.answerDate || '',
    file.role, file.title, file.format, new URL(file.local, 'https://javniuvid.rs').href,
    record.source, file.url || ''])).join('');
  return [record.id, { filters, text, rows }];
}

export function csvIndex() {
  const latest = filterRecords({});
  return {
    header: csv(header), records: Object.fromEntries(latest.map(entry)),
    recent: latest.map(r => r.id), alphabetic: filterRecords({ red: 'az' }).map(r => r.id)
  };
}
