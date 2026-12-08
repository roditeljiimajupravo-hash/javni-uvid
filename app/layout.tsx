import type { Metadata } from 'next';
import ArchiveLayout from '@/components/archive-layout';
import './globals.css';
export const metadata: Metadata = {title:{default:'Javni uvid — zahtevi i odgovori institucija',template:'%s · Javni uvid'},description:'Javna zbirka zahteva za informacije, odgovora institucija i dostavljenih dokumenata iz Srbije.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="sr-Latn"><body><ArchiveLayout>{children}</ArchiveLayout></body></html>;
}
