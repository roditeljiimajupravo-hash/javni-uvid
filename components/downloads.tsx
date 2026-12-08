'use client';
import { publicPath } from '@/lib/public-path';
import { useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
type BundleFile={href:string;name:string};
export function Bundle({id,files,bundle,label='Preuzmi sve (ZIP)',compact=false}:{id:string;files:BundleFile[];bundle?:string;label?:string;compact?:boolean}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const style=compact?'outline bundle-compact':'primary';
 if(bundle)return <a href={publicPath(bundle)} download className={style}><Download size={16}/>{label}</a>;
 async function download(){
   setBusy(true);setError('');
   try{
     const {zipSync}=await import('fflate');const contents:Record<string,Uint8Array>={};let total=0;
     for(const f of files){
       const url=new URL(f.href,window.location.origin);
       const response=await fetch(url,{signal:AbortSignal.timeout(40000)});
       if(!response.ok||response.headers.get('content-type')?.includes('text/html'))throw new Error('source');
       const bytes=new Uint8Array(await response.arrayBuffer());total+=bytes.length;
       if(!bytes.length||total>70*1024*1024)throw new Error('limit');
       contents[f.name]=bytes;
     }
     const zipped=zipSync(contents,{level:0});
     const link=document.createElement('a');const address=URL.createObjectURL(new Blob([new Uint8Array(zipped)],{type:'application/zip'}));
     link.href=address;link.download=id+'.zip';document.body.appendChild(link);link.click();link.remove();
     window.setTimeout(()=>URL.revokeObjectURL(address),60000);
   }catch{setError('Priprema paketa nije uspela. Pokušajte ponovo ili otvorite predmet da preuzmete pojedinačne dokumente.');}finally{setBusy(false);}
 }
 return <div className="bundle"><button type="button" onClick={download} disabled={busy} className={style}>{busy?<LoaderCircle className="spin" size={17}/>:<Download size={17}/>} {busy?'Priprema paketa…':label}</button>{error&&<p role="alert" className="error">{error}</p>}</div>
}
