import Link from 'next/link';
import { LoginForm } from '../../components';

export const metadata = { title: 'Entrar', robots: 'noindex' };
export default function Page() {
  return (
    <main className="login-wrap">
      <Link href="/" className="logo">História<span>.Xap</span></Link>
      <h1>Área do administrador</h1>
      <LoginForm />
    </main>
  );
}
