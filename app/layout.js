import { Archivo, Newsreader } from 'next/font/google';
import './globals.css';

const display = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--f-display', display: 'swap' });
const text = Newsreader({ subsets: ['latin'], variable: '--f-text', display: 'swap', style: ['normal', 'italic'] });

export const metadata = {
  title: { default: 'História.Xap', template: '%s | História.Xap' },
  description: 'Artigos históricos diários: Segunda Guerra, escravidão no Brasil e muito mais.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
