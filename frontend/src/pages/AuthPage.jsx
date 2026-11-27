import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Boxes, Eye, EyeOff, PackageCheck, ShieldCheck, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiError } from '../lib/api.js';

export default function AuthPage({ register = false }) {
  const { user, login, register: signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try { if (register) await signUp(form); else await login({ email: form.email, password: form.password }); navigate('/', { replace: true }); }
    catch (err) { setError(apiError(err)); }
    finally { setBusy(false); }
  };
  return <div className="auth-page"><section className="auth-showcase"><div className="auth-brand"><div className="brand-mark"><Boxes size={21} /></div><span>stock<span className="brand-light">control</span></span></div><div className="showcase-content"><div className="eyebrow"><span className="eyebrow-dot" /> CONTROLE COM CLAREZA</div><h1>Seu estoque,<br /><span>sob controle.</span></h1><p>Uma forma simples e inteligente de acompanhar produtos, entradas e saídas em um só lugar.</p><div className="showcase-points"><div><PackageCheck size={18} /><span>Visibilidade total do estoque</span></div><div><TrendingUp size={18} /><span>Movimentações em tempo real</span></div><div><ShieldCheck size={18} /><span>Seus dados protegidos</span></div></div></div><div className="showcase-footer">StockControl <span>•</span> Gestão que acompanha seu negócio</div><div className="decor decor-one" /><div className="decor decor-two" /></section><section className="auth-panel"><div className="auth-form-wrap"><div className="auth-form-heading"><span className="form-kicker">{register ? 'COMECE AGORA' : 'BEM-VINDO DE VOLTA'}</span><h2>{register ? 'Crie sua conta' : 'Acesse sua conta'}</h2><p>{register ? 'Preencha seus dados para começar a organizar seu estoque.' : 'Entre para acessar seu painel de estoque.'}</p></div><form onSubmit={submit} className="auth-form">{register && <label>Nome completo<input name="name" value={form.name} onChange={update} placeholder="Como podemos te chamar?" autoComplete="name" required minLength={2} /></label>}<label>E-mail<input name="email" type="email" value={form.email} onChange={update} placeholder="voce@empresa.com" autoComplete="email" required /></label><label>Senha<div className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="Mínimo de 8 caracteres" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : 1} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Mostrar senha">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>{error && <div className="alert alert-error">{error}</div>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Aguarde...' : register ? 'Criar minha conta' : 'Entrar na plataforma'}<span>→</span></button></form><div className="auth-switch">{register ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <Link to={register ? '/login' : '/register'}>{register ? 'Fazer login' : 'Criar conta'}</Link></div><div className="auth-security"><ShieldCheck size={15} /> Conexão segura e dados criptografados</div></div></section></div>;
}
