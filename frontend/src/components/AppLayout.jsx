import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Boxes, ChartNoAxesCombined, ArrowLeftRight, Settings, LogOut, Menu, X, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Visão geral', icon: ChartNoAxesCombined, end: true },
  { to: '/products', label: 'Produtos', icon: Boxes },
  { to: '/movements', label: 'Movimentações', icon: ArrowLeftRight },
  { to: '/profile', label: 'Configurações', icon: Settings },
];
const titles = { '/': 'Visão geral', '/products': 'Produtos', '/movements': 'Movimentações', '/profile': 'Configurações' };

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  return <div className="app-shell">
    {open && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Boxes size={21} /></div><span>stock<span className="brand-light">control</span></span><button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Fechar menu"><X size={19} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span>{label === 'Movimentações' && <span className="nav-dot" />}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-badge">?</div><strong>Precisa de ajuda?</strong><span>Consulte a documentação do sistema.</span></div><div className="user-mini"><div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</div><div className="user-details"><strong>{user?.name}</strong><span>{user?.email}</span></div><button className="icon-button logout-button" title="Sair" onClick={logout}><LogOut size={17} /></button></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button><div className="breadcrumb">Workspace <span>/</span> <strong>{titles[location.pathname] || 'Produto'}</strong></div><div className="topbar-actions"><span className="today-label">Gestão de estoque</span><button className="icon-button notification-button" aria-label="Notificações"><Bell size={18} /></button><div className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</div></div></header><section className="page-content"><Outlet /></section></main>
  </div>;
}
