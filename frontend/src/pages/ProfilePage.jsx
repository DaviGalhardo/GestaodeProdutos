import { useAuth } from '../context/AuthContext.jsx';
import { CircleUserRound, ShieldCheck, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  return <div className="page-stack narrow-page"><div className="page-heading"><div><span className="page-kicker">SUA CONTA</span><h1>Configurações</h1><p>Informações do perfil e sessão.</p></div></div><section className="panel profile-card"><div className="profile-cover"><div className="profile-avatar">{user?.name?.slice(0,1).toUpperCase()}</div></div><div className="profile-details"><span className="page-kicker">PERFIL DO USUÁRIO</span><h2>{user?.name}</h2><p>{user?.email}</p><div className="profile-info-row"><div className="profile-info-icon"><CircleUserRound size={18} /></div><div><span>Nome</span><strong>{user?.name}</strong></div></div><div className="profile-info-row"><div className="profile-info-icon"><ShieldCheck size={18} /></div><div><span>Conta</span><strong>Conta protegida por autenticação JWT</strong></div></div><button className="button button-danger-outline" onClick={logout}><LogOut size={16} /> Encerrar sessão</button></div></section></div>;
}
