import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Humble Group USA — Events', description: 'Where to meet Humble Group USA: upcoming trade shows and past events.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
