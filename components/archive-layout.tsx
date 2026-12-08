import { publicPath } from '@/lib/public-path';
import { Archive, FolderPlus } from 'lucide-react';
export default function ArchiveLayout({children}:{children:React.ReactNode}) {
  return <>
    <a className="skip" href="#sadrzaj">Preskoči na sadržaj</a>
    <header className="mast"><div className="shell nav-shell">
      <a className="brand" href={publicPath('/')} aria-label="Javni uvid, početna"><span className="brand-mark"><Archive size={24} strokeWidth={1.8}/></span>Javni uvid</a>
      <nav aria-label="Glavna navigacija"><a href={publicPath('/#arhiva')}>Arhiva</a><a href={publicPath('/institucije')}>Institucije</a><a href={publicPath('/projekat/')}>Zahtevi institucijama</a><a href={publicPath('/o-arhivi')}>O arhivi</a></nav>
      <a href={publicPath('/doprinesi')} className="outline top-cta"><FolderPlus size={17}/>Predloži dokument</a>
    </div></header>{children}
    <footer><div className="shell foot"><a href={publicPath('/')} className="footer-name"><Archive size={20}/> Javni uvid</a><span>Javna arhiva zahteva i odgovora u Srbiji</span><a href={publicPath('/o-arhivi')}>Izvori i obuhvat</a></div></footer>
  </>;
}
