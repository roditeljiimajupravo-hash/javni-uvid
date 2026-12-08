import { publicPath } from '@/lib/public-path';
import rawRecords from '@/data/predmeti.json';

export type DocumentFile = { role: string; title: string; url?: string; local: string; format: string; bytes?: number; note?: string };
export type ArchiveRecord = {
  id: string; title: string; institution: string; kind: string; city: string; topic: string; year: number;
  date?: string; answerDate?: string; dateLabel?: string; publisher: string; source: string; summary: string; outcome?: string;
  files: DocumentFile[]; bundle?: string;
};
export const records: ArchiveRecord[] = rawRecords;
export const directoryUrl = 'https://data.poverenik.rs/podaci/katalog';
export const contact = 'urednici@roditeljiimajupravo.com';
const transliteration: Record<string,string> = {а:'a',б:'b',в:'v',г:'g',д:'d',ђ:'dj',е:'e',ж:'z',з:'z',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ћ:'c',у:'u',ф:'f',х:'h',ц:'c',ч:'c',џ:'dz',ш:'s',đ:'dj'};
export function fold(text:string) {
  return text.toLocaleLowerCase('sr-Latn').replace(/[а-яђјљњћџđ]/gu,c=>transliteration[c] || c).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
}
export function matches(query:string, values:(string|number|undefined)[]) {
  const haystack=fold(values.filter(Boolean).join(' '));
  return fold(query).split(' ').every(word=>haystack.includes(word));
}
export type Params = Record<string,string|string[]|undefined>;
export function field(params:Params, key:string) {
  const value=params[key]; return (Array.isArray(value)?value[0]:value)||'';
}
export const facets=[['vrsta','Vrsta institucije','kind'],['mesto','Grad ili opština','city'],['tema','Tema','topic'],['godina','Godina','year']] as const;
export const collator=new Intl.Collator('sr-Latn',{sensitivity:'base',numeric:true});
export function options(fieldName:'kind'|'city'|'topic'|'year') {
  const values=[...new Set(records.map(r=>String(r[fieldName])))];
  return values.sort((a,b)=>fieldName==='year'?Number(b)-Number(a):collator.compare(a,b));
}
export function recordDate(r:ArchiveRecord) { return r.answerDate||r.date||String(r.year); }
export function filterRecords(p:Params) {
  const q=field(p,'q'), org=field(p,'institucija');
  return records.filter(r=>(!org||r.institution===org)&&facets.every(([key,,prop])=>!field(p,key)||String(r[prop])===field(p,key))
    &&matches(q,[r.title,r.institution,r.city,r.kind,r.topic,r.summary,r.publisher,r.year,...r.files.map(f=>f.title)]))
    .sort((a,b)=>field(p,'red')==='az'?collator.compare(a.title,b.title):recordDate(b).localeCompare(recordDate(a))||collator.compare(a.title,b.title));
}
export function queryUrl(path:string,params:Params,changes:Record<string,string|undefined>={},hash='') {
  const qs=new URLSearchParams();
  for (const key of Object.keys({...params,...changes})) {
    const value=Object.prototype.hasOwnProperty.call(changes,key)?changes[key]:field(params,key);
    if(value) qs.set(key,value);
  }
  return publicPath(path)+(qs.size?'?'+qs.toString():'')+(hash?'#'+hash:'');
}
export function decl(n:number, one:string, few:string, many:string) {
  const end=n%10, teen=n%100;
  return end===1&&teen!==11?one:end>=2&&end<=4&&(teen<12||teen>14)?few:many;
}
export function dateText(s:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const [y,m,d]=s.split('-');return d+'.'+m+'.'+y+'.';
}
export function fileHref(r:ArchiveRecord,index:number) {
  return publicPath(r.files[index].local);
}
export function docName(r:ArchiveRecord,i:number) {
  const f=r.files[i];return r.id+'-'+String(i+1).padStart(2,'0')+'-'+fold(f.role).replaceAll(' ','-')+'.'+f.format.toLowerCase();
}
export function pageIndex(p:Params,total:number,perPage:number) {
  const n=Number(field(p,'strana')); return Math.min(Math.max(Number.isSafeInteger(n)?n:1,1),Math.max(1,Math.ceil(total/perPage)));
}
