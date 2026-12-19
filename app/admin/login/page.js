import Link from 'next/link';
import { LoginForm, ThemeToggle } from '../../components';

export const metadata = { title: 'Entrar', robots: 'noindex' };
export default function Page() {
  return (
    <main className="login-wrap">
      <div className="admin-bar"><ThemeToggle /></div>
      <Link href="/" className="logo">História<span>.Xap</span></Link>
      <h1>Área do administrador</h1>
      <LoginForm />
    </main>
  );
}
