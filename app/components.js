'use client';
import { useActionState, useId, useState } from 'react';
import { subscribe, login } from './actions';

export function Photo({ src, alt = '', className = '' }) {
  const [bad, setBad] = useState(!src);
  return bad
    ? <div className={`photo photo-fallback ${className}`} role="img" aria-label={alt} />
    : <img className={`photo ${className}`} src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

export function SubscribeForm() {
  const id = useId();
  const [s, act, pending] = useActionState(subscribe, null);
  return (
    <form action={act} className="sub">
      <label htmlFor={id} className="sr">Seu e-mail para receber avisos de novas edições</label>
      <div className="pill-form">
        <input id={id} name="email" type="email" required placeholder="seu@email.com" autoComplete="email" />
        <button disabled={pending}>{pending ? 'Salvando…' : 'Avisar-me'}</button>
      </div>
      <p className={s?.ok ? 'ok' : 'err'} role="status">{s?.msg}</p>
    </form>
  );
}

export function LoginForm() {
  const [s, act, pending] = useActionState(login, null);
  return (
    <form action={act} className="login">
      <label>E-mail<input name="email" type="email" required autoComplete="username" /></label>
      <label>Senha<input name="password" type="password" required autoComplete="current-password" /></label>
      <button disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
      <p className="err" role="alert">{s?.msg}</p>
    </form>
  );
}

export function ThemeToggle() {
  const toggle = () => {
    const el = document.documentElement;
    const next = el.dataset.theme === 'dark' ? 'light' : 'dark';
    el.dataset.theme = next;
    try { localStorage.setItem('hx-theme', next); } catch {}
  };
  return (
    <button type="button" className="theme" onClick={toggle} aria-label="Alternar entre modo claro e escuro" title="Alternar tema">
      <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    </button>
  );
}
