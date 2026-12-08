import { publicPath } from '@/lib/public-path';
import { Archive, Building2, ChevronDown, ChevronLeft, ChevronRight, Download, FileText, Files, FolderOpen, MapPin } from 'lucide-react';
import { dateText, decl, field, fileHref, pageIndex, queryUrl, recordDate, type ArchiveRecord, type Params } from '@/lib/arhiva';

export function Crumbs({current}:{current:string}) {
  return <nav className="crumbs" aria-label="Putanja"><a href={publicPath('/')}>Javni uvid</a><ChevronRight size={15}/><span>{current}</span></nav>;
}
export function SelectField({name,label,values,all,value}:{name:string;label:string;values:string[];all:string;value:string}) {
  return <label className="select-field"><span>{label}</span><span className="select-wrap"><select name={name} defaultValue={value}><option value="">{all}</option>{values.map(v=><option key={v} value={v}>{v}</option>)}</select><ChevronDown size={16} aria-hidden="true"/></span></label>;
}
export function Pager({params,total,perPage,path,hash='rezultati'}:{params:Params;total:number;perPage:number;path:string;hash?:string}) {
  const page=pageIndex(params,total,perPage), last=Math.ceil(total/perPage);
  if(last<2)return null;
  return <nav className="pager" aria-label="Stranice rezultata">{page>1&&<a href={queryUrl(path,params,{strana:String(page-1)},hash)}><ChevronLeft size={16}/>Prethodna</a>}<span>Strana {page} od {last}</span>{page<last&&<a href={queryUrl(path,params,{strana:String(page+1)},hash)}>Sledeća<ChevronRight size={16}/></a>}</nav>;
}
export function Stats({items}:{items:ArchiveRecord[]}) {
  const count=items.length, orgs=new Set(items.map(r=>r.institution+'|'+r.city)).size, docs=items.reduce((n,r)=>n+r.files.length,0);
  return <div className="stats" aria-label="Obim ove arhive"><span><FolderOpen size={17}/><strong>{count}</strong>{decl(count,'predmet','predmeta','predmeta')}</span><span><Building2 size={17}/><strong>{orgs}</strong>{decl(orgs,'institucija','institucije','institucija')}</span><span><Files size={17}/><strong>{docs}</strong>{decl(docs,'dokument','dokumenta','dokumenata')}</span></div>;
}
export function RecordRow({item:r}:{item:ArchiveRecord}) {
  const primary=r.files.findIndex(f=>f.role==='Odgovor');
  return <article className="record-row">
    <span className="file-art" aria-hidden="true"><FileText size={23} strokeWidth={1.5}/></span>
    <div className="record-copy"><div className="row-meta"><span className="tag">{r.topic}</span><span className="dot-sep">·</span><time>{dateText(recordDate(r))}</time></div>
      <h3><a href={publicPath('/predmet/'+r.id)}>{r.title}</a></h3><div className="orgline"><Building2 size={15}/><span>{r.institution}</span><span className="place"><MapPin size={14}/>{r.city}</span></div>
    </div>
    <div className="row-act"><a className="open-case" href={publicPath('/predmet/'+r.id)}><FolderOpen size={16}/>Otvori predmet</a>
    {primary>=0&&<a className="mini-action" href={fileHref(r,primary)} download aria-label={'Preuzmi odgovor za predmet '+r.title}><Download size={14}/>Preuzmi odgovor</a>}</div>
  </article>;
}
export function NoResults({href='/',children}:{href?:string;children?:React.ReactNode}) {
  return <div className="empty"><Archive size={30}/><h3>Nema rezultata za ovu pretragu.</h3><p>{children||'Promenite pojam ili izaberite šire filtere.'}</p><a className="outline" href={publicPath(href)}>Prikaži sve</a></div>;
}
export function FilterChips({params}:{params:Params}) {
  const keys=['q','vrsta','mesto','tema','godina','institucija'];
  const active=keys.filter(k=>field(params,k));
  if(!active.length)return null;
  return <div className="chips">{active.map(k=><a key={k} aria-label={'Ukloni filter '+field(params,k)} href={queryUrl('/',params,{[k]:undefined,strana:undefined},'arhiva')}>{field(params,k)}<span aria-hidden="true">×</span></a>)}<a className="clear" href={publicPath('/#arhiva')}>Poništi sve</a></div>;
}
