import { publicPath } from '@/lib/public-path';
import { Building2, ExternalLink, MapPin, Search } from 'lucide-react';
import { Crumbs,NoResults,Pager,SelectField } from '@/components/archive-ui';
import directory from '@/data/imenik.json';
import { collator,dateText,decl,directoryUrl,field,matches,pageIndex,queryUrl,records,type Params } from '@/lib/arhiva';
export const metadata={title:'Institucije'};
type Entry={name:string;kind:string;city:string};
const official=directory as {source:string;asOf?:string;entries:Entry[]};
const orgs=new Map<string,Entry&{count:number}>();
for(const r of records){const key=r.institution+'|'+r.city;const old=orgs.get(key);orgs.set(key,{name:r.institution,kind:r.kind,city:r.city,count:(old?.count||0)+1});}
const gathered=[...orgs.values()].sort((a,b)=>collator.compare(a.name,b.name));
export default async function Institutions({searchParams}:{searchParams:Promise<Params>}) {
 const p=await searchParams,all=field(p,'spisak')==='katalog';
 const items: (Entry&{count?:number})[]=all?official.entries:gathered;
 const q=field(p,'q'), category=field(p,'vrsta'), city=field(p,'mesto');
 const filtered=items.filter(i=>(!category||i.kind===category)&&(!city||i.city===city)&&matches(q,[i.name,i.city,i.kind]));
 const cats=[...new Set(items.map(i=>i.kind).filter(Boolean))].sort(collator.compare);
 const perPage=18,page=pageIndex(p,filtered.length,perPage),count=filtered.length;
 return <main className="shell subpage" id="sadrzaj"><Crumbs current="Institucije"/><div className="page-heading"><div className="kicker"><span className="line"/>Javni uvid</div><h1>Institucije</h1><p className="lead">Pronađite dokumente pojedinačne ustanove ili potražite organ u imeniku javnih institucija.</p></div>
 <nav className="tabs" aria-label="Izbor imenika"><a aria-current={!all?'page':undefined} href={publicPath('/institucije')}>Sa dokumentima <span>{gathered.length}</span></a>{official.entries.length>0?<a aria-current={all?'page':undefined} href={publicPath('/institucije?spisak=katalog')}>Javni imenik <span>{official.entries.length.toLocaleString('sr-Latn')}</span></a>:<a href={directoryUrl} target="_blank" rel="noreferrer">Imenik Poverenika <ExternalLink size={15}/></a>}</nav>
 {all&&<p className="data-note">Imenik kombinuje podatke Poverenika i Vlade Srbije. Presek{official.asOf?' od '+dateText(official.asOf):''} sadrži nazive, vrste institucija i dostupna sedišta. <a href={directoryUrl} rel="noreferrer" target="_blank">Katalog Poverenika</a> · <a href="https://www.srbija.gov.rs/pages/article.php?id=67236" rel="noreferrer" target="_blank">Imenik Vlade Srbije</a></p>}
 <form className="institution-search" action={publicPath('/institucije#rezultati')} method="get">{all&&<input type="hidden" name="spisak" value="katalog"/>}<label className="search-input"><Search size={20}/><span className="sr-only">Naziv ili mesto</span><input name="q" type="search" defaultValue={q} placeholder="Naziv institucije ili mesto"/></label><SelectField name="vrsta" label="Vrsta institucije" all="Sve vrste" values={cats} value={category}/><button className="primary">Pretraži</button></form>
 <div id="rezultati" className="results-head"><h2>{all?'Zapisi u imeniku':'Institucije sa dokumentima'} <span className="count">{count.toLocaleString('sr-Latn')}</span></h2></div>
 {!count?<NoResults href={all?'/institucije?spisak=katalog':'/institucije'}/>:<div className="inst-list">{filtered.slice((page-1)*perPage,page*perPage).map((i,n)=><article className="inst-row" key={i.name+i.city+n}><span className="file-art"><Building2 size={22}/></span><div><div className="row-meta">{i.kind}</div><h3>{i.name}</h3>{i.city&&<div className="orgline"><MapPin size={14}/>{i.city}</div>}</div><a className="open-case" href={all?queryUrl('/',{q:i.name},{},'arhiva'):queryUrl('/',{institucija:i.name,mesto:i.city},{},'arhiva')}>{all?'Pretraži arhivu':(i.count+' '+decl(i.count||0,'predmet','predmeta','predmeta'))}</a></article>)}</div>}
 <Pager path="/institucije" params={p} total={count} perPage={perPage}/>
 </main>;
}
