import { notFound } from 'next/navigation';
import { Building2, CalendarDays, Download, ExternalLink, FileText, Files, MapPin } from 'lucide-react';
import { Crumbs } from '@/components/archive-ui';
import { Bundle } from '@/components/downloads';
import { dateText,decl,docName,fileHref,queryUrl,records, type ArchiveRecord } from '@/lib/arhiva';
type Route={params:Promise<{id:string}>};
export async function generateMetadata({params}:Route){const {id}=await params;const r=records.find(r=>r.id===id);return {title:r?.title||'Predmet'};}
function availability(r:ArchiveRecord) {
 const roles=new Set(r.files.map(f=>f.role));
 if(r.outcome)return r.outcome;
 if(roles.has('Zahtev')&&roles.has('Odgovor'))return 'Zahtev i odgovor';
 if(roles.has('Odgovor'))return 'Objavljen odgovor';
 if(roles.has('Zahtev'))return 'Objavljen zahtev';
 return 'Prilozi uz odgovor';
}
function sizeText(n?:number){if(!n)return '';return n>=1048576?(n/1048576).toLocaleString('sr-Latn',{maximumFractionDigits:1})+' MB':Math.max(1,Math.round(n/1024))+' KB';}
export default async function Case({params}:Route) {
 const {id}=await params;const r=records.find(r=>r.id===id);if(!r)notFound();
 return <main className="shell subpage" id="sadrzaj"><Crumbs current="Predmet"/><div className="detail-top"><div className="article-intro">
   <span className="tag">{r.topic}</span><h1>{r.title}</h1><p className="lead">{r.summary}</p></div>
   <aside className="facts"><h2>Podaci o predmetu</h2><div><Building2/><span><small>Institucija</small><a href={queryUrl('/',{institucija:r.institution,mesto:r.city},{},'arhiva')}>{r.institution}</a></span></div><div><MapPin/><span><small>Sedište</small>{r.city}</span></div>
   {r.date&&<div><CalendarDays/><span><small>{r.dateLabel||(r.answerDate?'Datum zahteva':'Datum u izvoru')}</small>{dateText(r.date)}</span></div>}{r.answerDate&&r.answerDate!==r.date&&<div><CalendarDays/><span><small>Datum odgovora</small>{dateText(r.answerDate)}</span></div>}
   <div><Files/><span><small>Objavljena građa</small>{availability(r)}</span></div></aside></div>
   <section className="detail-files"><div className="results-head"><h2>Dokumenti <span className="count">{r.files.length}</span></h2>
   {r.files.length>1&&<Bundle id={r.id} files={r.files.map((f,i)=>({href:fileHref(r,i),name:docName(r,i)}))} bundle={r.bundle}/>}</div>
   <div className="doc-list">{r.files.map((f,i)=><div className="doc-row" key={i}><span className="file-art"><FileText size={22}/></span><div className="doc-info"><small>{f.role} <span>·</span> {f.format}{f.bytes?' · '+sizeText(f.bytes):''}</small><h3>{f.title}</h3>{f.note&&<p>{f.note}</p>}</div><div className="doc-actions"><a className="outline" href={fileHref(r,i)} download={docName(r,i)}><Download size={16}/>Preuzmi</a>{f.url&&<a className="small-link" href={f.url} rel="noreferrer" target="_blank">Kod izvora <ExternalLink size={12}/></a>}</div></div>)}</div>
   </section><div className="provenance"><div><strong>Izvor dokumentacije</strong><p>{r.publisher}</p></div><a href={r.source} rel="noreferrer" target="_blank">Otvori izvornu objavu <ExternalLink size={15}/></a></div>
 </main>;
}
