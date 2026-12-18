import type { Metadata } from 'next';
import '@fontsource/apfel-grotezk/400.css';
import '@fontsource/apfel-grotezk/700.css';
import './globals.css';
export const metadata: Metadata = { title: 'TETRAPOD | SAENA LABS INC.', description: 'AI for the work that cannot leave the network.', robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
