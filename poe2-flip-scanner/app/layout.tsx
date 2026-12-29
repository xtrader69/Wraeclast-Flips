import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Wraeclast Flips — PoE 2 Currency Scanner',
  description: 'Path of Exile 2 currency exchange history and flip opportunities.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
