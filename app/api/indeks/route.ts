import { filterRecords,fileHref,type Params } from '@/lib/arhiva';
function csv(value:string|number) { return '"'+String(value).replaceAll('"','""')+'"'; }
export async function GET(request:Request) {
  const url=new URL(request.url); const params:Params=Object.fromEntries(url.searchParams);
  const header=['Predmet','Institucija','Vrsta institucije','Mesto','Tema','Godina','Datum zahteva ili zapisa','Datum odgovora','Vrsta dokumenta','Dokument','Format','Preuzimanje','Izvor predmeta','Izvor datoteke'];
  const rows=filterRecords(params).flatMap(r=>r.files.map((f,i)=>[r.title,r.institution,r.kind,r.city,r.topic,r.year,r.date||'',r.answerDate||'',f.role,f.title,f.format,new URL(fileHref(r,i),url).href,r.source,f.url||'']));
  return new Response('\uFEFF'+[header,...rows].map(row=>row.map(csv).join(',')).join('\r\n')+'\r\n',{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="javni-uvid-dokumenti.csv"','X-Content-Type-Options':'nosniff'}});
}
