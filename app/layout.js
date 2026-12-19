import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const main = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-main', display: 'swap' });

export const metadata = {
  title: { default: 'História.Xap', template: '%s | História.Xap' },
  description: 'Um artigo histórico novo a cada dia: Segunda Guerra, escravidão no Brasil e muito mais.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4eee7' },
    { media: '(prefers-color-scheme: dark)', color: '#1f1f22' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={main.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('hx-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}" }} />
      </head>
      <body>
        <div className="bg" aria-hidden="true"><i /><i /><i /></div>
        {children}
      </body>
    </html>
  );
}
