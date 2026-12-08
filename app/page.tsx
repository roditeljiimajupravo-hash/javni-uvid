import { publicPath } from '@/lib/public-path';
import { Archive, Download, Filter, Search } from 'lucide-react';
import { Bundle } from '@/components/downloads';
import bundles from '@/data/paketi.json';
import { FilterChips, NoResults, Pager, RecordRow, SelectField, Stats } from '@/components/archive-ui';
import { docName, facets, field, fileHref, filterRecords, options, pageIndex, queryUrl, records, type Params } from '@/lib/arhiva';
export default async function Home({searchParams}:{searchParams:Promise<Params>}) {
  const p=await searchParams, filtered=filterRecords(p), perPage=8, page=pageIndex(p,filtered.length,perPage);
  const choices=['Sve vrste','Sva mesta','Sve teme','Sve godine'];
  return <main id="sadrzaj"><section className="hero"><div className="shell hero-layout">
    <div><div className="kicker"><span className="line"/>Informacije od javnog značaja <span className="kicker-sep">/</span> Srbija</div>
      <h1>Zahtevi i odgovori<br/><em>javnih institucija.</em></h1>
      <p>Pronađite šta je traženo od institucija u Srbiji, pročitajte odgovore i preuzmite dokumente.</p><Stats items={records}/><a className="project-entry" href={publicPath('/projekat/')}>Pratite zahteve poslate institucijama</a>
    </div>
    <div className="hero-media"><img src={publicPath('/slike/arhivske-fascikle.webp')} width="940" height="627" alt="" fetchPriority="high"/></div>
  </div></section>
  <section className="shell search-section" id="arhiva" aria-labelledby="naslov-pretrage">
    <div className="section-heading"><div className="heading-icon"><Archive size={22}/></div><h2 id="naslov-pretrage">Pretraga arhive</h2></div>
    <form method="get" action={publicPath('/#arhiva')} className="search-panel">
      {field(p,'institucija')&&<input type="hidden" name="institucija" value={field(p,'institucija')}/>}
      {field(p,'red')&&<input type="hidden" name="red" value={field(p,'red')}/>}
      <div className="search-bar"><label className="search-input"><Search size={21}/><span className="sr-only">Pojam za pretragu</span><input type="search" name="q" defaultValue={field(p,'q')} placeholder="Naziv institucije, tema ili ključna reč"/></label><button type="submit" className="primary">Pretraži</button></div>
      <div className="filter-row"><span className="filter-icon" aria-hidden="true"><Filter size={17}/></span>{facets.map(([key,label,prop],i)=><SelectField key={key} name={key} label={label} value={field(p,key)} all={choices[i]} values={options(prop)}/>)}</div>
    </form>
    <FilterChips params={p}/>
    <div className="results-head" id="rezultati"><h2>Predmeti <span className="count">{filtered.length}</span></h2><div className="result-tools">
      {filtered.length>0&&<Bundle compact id="javni-uvid-dokumenti" label="Preuzmi dokumente (ZIP)" bundle={filtered.length===records.length&&bundles.full?bundles.full:filtered.length===1?filtered[0].bundle:undefined} files={filtered.flatMap(r=>r.files.map((_f,i)=>({href:fileHref(r,i),name:r.id+'/'+docName(r,i)})))}/>}
      <a className="soft-link" href={queryUrl('/api/indeks',p,{strana:undefined})} download><Download size={16}/><span>Preuzmi spisak <small>CSV</small></span></a>
      {filtered.length>1&&<details className="sort"><summary>{field(p,'red')==='az'?'Po naslovu':'Najnoviji'}<span aria-hidden="true">⌄</span></summary><div><a href={queryUrl('/',p,{red:undefined,strana:undefined},'rezultati')}>Najnoviji</a><a href={queryUrl('/',p,{red:'az',strana:undefined},'rezultati')}>Po naslovu</a></div></details>}
    </div></div>
    {!filtered.length?<NoResults/>:<div className="record-list">{filtered.slice((page-1)*perPage,page*perPage).map(r=><RecordRow key={r.id} item={r}/>)}</div>}
    <Pager path="/" params={p} total={filtered.length} perPage={perPage}/>
  </section></main>;
}
