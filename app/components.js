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
