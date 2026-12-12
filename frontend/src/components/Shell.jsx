import { NavLink, Link } from 'react-router-dom';
import { Droplets, House, Activity, Map, BarChart3, Bell, LayoutDashboard, Languages, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Shell({ children }) {
  const { t, toggle, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const links = [
    ['/', 'home', House], ['/live', 'liveMonitoring', Activity],
    ['/map', 'map', Map], ['/analytics', 'analytics', BarChart3],
    ['/alerts', 'alerts', Bell], ['/authorities', 'authorities', LayoutDashboard]
  ];
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark"><Droplets/></span><span><b>{t('brand')}</b><small>{t('tagline')}</small></span></Link>
      <button className="mobile-menu" onClick={() => setOpen(v => !v)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? 'nav-links open' : 'nav-links'}>
        {links.map(([to,key,Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}><Icon size={17}/>{t(key)}</NavLink>)}
      </nav>
      <button className="lang-btn" onClick={toggle}><Languages size={17}/>{lang === 'ar' ? 'English' : 'العربية'}</button>
    </header>
    {children}
    <footer className="footer">{t('footer')}</footer>
  </div>;
}