import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { LogoMark, IconRepo, IconInstallations, IconLogout } from '../icons'

const NAV_ITEMS = [
  { to: '/dashboard',     label: 'Repositories',  Icon: IconRepo },
  { to: '/installations', label: 'Installations', Icon: IconInstallations },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login')
  }

  return (
    <aside style={s.sidebar}>
      <SidebarLogo />
      <nav style={s.nav}>
        <p style={s.navSection}>Platform</p>
        {NAV_ITEMS.map((item) => (
          <SidebarLink key={item.to} to={item.to} label={item.label} Icon={item.Icon} />
        ))}
      </nav>
      <UserFooter user={user} onLogout={handleLogout} loggingOut={loggingOut} />
    </aside>
  )
}

function SidebarLogo() {
  return (
    <div style={s.logoWrap}>
      <div style={s.logoIcon}><LogoMark size={18} /></div>
      <div>
        <p style={s.logoName}>Preview Intel</p>
        <p style={s.logoSub}>AI PR Reviews</p>
      </div>
    </div>
  )
}

function SidebarLink({ to, label, Icon }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}
    >
      <Icon size={15} />
      {label}
    </NavLink>
  )
}

function UserFooter({ user, onLogout, loggingOut }) {
  return (
    <div style={s.footer}>
      <div style={s.userRow}>
        {user?.avatarUrl
          ? <img src={user.avatarUrl} alt={user.username} style={s.avatar} />
          : <div style={s.avatarFallback}>{user?.username?.[0]?.toUpperCase()}</div>
        }
        <div style={s.userInfo}>
          <p style={s.userName}>{user?.username}</p>
          {user?.isAdmin && <p style={s.adminBadge}>Admin</p>}
        </div>
      </div>
      <button onClick={onLogout} disabled={loggingOut} style={s.logoutBtn} title="Sign out">
        <IconLogout size={15} />
      </button>
    </div>
  )
}

const s = {
  sidebar: {
    width: 'var(--sidebar-width)',
    minHeight: '100vh',
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    zIndex: 100,
    overflowY: 'auto',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '20px 16px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    marginBottom: '8px',
  },
  logoIcon: {
    width: '34px', height: '34px',
    background: 'var(--accent-primary-subtle)',
    borderRadius: 'var(--radius-md)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--accent-primary-glow)',
    flexShrink: 0,
  },
  logoName:  { fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.01em' },
  logoSub:   { fontSize: '10px', color: 'var(--text-tertiary)' },
  nav:       { flex: 1, padding: '8px' },
  navSection: {
    fontSize: '10px', fontWeight: '600', color: 'var(--text-tertiary)',
    textTransform: 'uppercase', letterSpacing: '0.08em',
    padding: '8px 10px 4px',
  },
  link: {
    display: 'flex', alignItems: 'center', gap: '9px',
    padding: '8px 10px',
    borderRadius: 'var(--radius-md)',
    fontSize: '13px', fontWeight: '400',
    color: 'var(--text-secondary)',
    transition: 'all var(--transition-fast)',
    marginBottom: '2px',
  },
  linkActive: { background: 'var(--accent-primary-subtle)', color: 'var(--accent-primary)', fontWeight: '500' },
  footer: {
    padding: '12px',
    borderTop: '1px solid var(--border-subtle)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
  },
  userRow:       { display: 'flex', alignItems: 'center', gap: '9px', overflow: 'hidden' },
  userInfo:      { overflow: 'hidden' },
  userName:      { fontSize: '12px', fontWeight: '500', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  adminBadge:    { fontSize: '10px', color: 'var(--accent-primary)', fontWeight: '500' },
  avatar:        { width: '30px', height: '30px', borderRadius: '50%', border: '1.5px solid var(--border-default)', flexShrink: 0 },
  avatarFallback: {
    width: '30px', height: '30px', borderRadius: '50%',
    background: 'var(--bg-overlay)', border: '1.5px solid var(--border-default)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', flexShrink: 0,
  },
  logoutBtn: {
    width: '28px', height: '28px', borderRadius: 'var(--radius-sm)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-tertiary)', cursor: 'pointer', border: 'none', background: 'none',
    flexShrink: 0, transition: 'color var(--transition-fast)',
  },
}
