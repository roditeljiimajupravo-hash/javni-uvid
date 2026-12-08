import { publicPath } from '@/lib/public-path';
import { Crumbs } from '@/components/archive-ui';
export default function Missing(){return <main className="shell subpage reading" id="sadrzaj"><Crumbs current="Stranica nije pronađena"/><h1>Stranica nije pronađena.</h1><p className="lead">Proverite adresu ili potražite predmet u arhivi.</p><a className="primary" href={publicPath('/#arhiva')}>Pretraži arhivu</a></main>;}
