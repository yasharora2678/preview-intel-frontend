import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Repositories', icon: IconRepo },
  { to: '/installations', label: 'Installations', icon: IconInstall },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login')
  }

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoIcon}>
          <LogoMark />
        </div>
        <div>
          <p style={styles.logoName}>Preview Intel</p>
          <p style={styles.logoSub}>AI PR Reviews</p>
        </div>
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        <p style={styles.navSection}>Platform</p>
        {NAV_ITEMS.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}

        {user?.isAdmin && (
          <>
            <p style={{ ...styles.navSection, marginTop: '20px' }}>Admin</p>
            <SidebarLink to="/admin" label="Global Analytics" icon={IconChart} />
          </>
        )}
      </nav>

      {/* User profile */}
      <div style={styles.userSection}>
        <div style={styles.userProfile}>
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.username} style={styles.avatar} />
          ) : (
            <div style={styles.avatarPlaceholder}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <div style={styles.userInfo}>
            <p style={styles.userName}>{user?.username}</p>
            {user?.isAdmin && <p style={styles.userBadge}>Admin</p>}
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          style={styles.logoutBtn}
          title="Sign out"
        >
          <IconLogout />
        </button>
      </div>
    </aside>
  )
}

function SidebarLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        ...styles.navLink,
        ...(isActive ? styles.navLinkActive : {}),
      })}
    >
      <Icon size={15} />
      {label}
    </NavLink>
  )
}

// ─── Icons ───────────────────────────────────────────────────────
function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M2 17l10 5 10-5" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 12l10 5 10-5" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    </svg>
  )
}

function IconRepo({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3h6v18H3zM15 3h6v18h-6zM9 12h6" />
    </svg>
  )
}

function IconInstall({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <path d="M17 13v8M13 17h8" />
    </svg>
  )
}

function IconChart({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 14l4-4 4 4 4-6" />
    </svg>
  )
}

function IconLogout({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    minHeight: '100vh',
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 100,
    overflowY: 'auto',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '20px 16px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    marginBottom: '8px',
  },
  logoIcon: {
    width: '34px',
    height: '34px',
    background: 'var(--accent-primary-subtle)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--accent-primary-glow)',
    flexShrink: 0,
  },
  logoName: {
    fontSize: '13px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '-0.01em',
  },
  logoSub: {
    fontSize: '10px',
    color: 'var(--text-tertiary)',
    fontWeight: '400',
  },
  nav: {
    flex: 1,
    padding: '8px 8px',
  },
  navSection: {
    fontSize: '10px',
    fontWeight: '600',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    padding: '8px 10px 4px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    padding: '8px 10px',
    borderRadius: 'var(--radius-md)',
    fontSize: '13px',
    fontWeight: '400',
    color: 'var(--text-secondary)',
    transition: 'all var(--transition-fast)',
    marginBottom: '2px',
  },
  navLinkActive: {
    background: 'var(--accent-primary-subtle)',
    color: 'var(--accent-primary)',
    fontWeight: '500',
  },
  userSection: {
    padding: '12px',
    borderTop: '1px solid var(--border-subtle)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    overflow: 'hidden',
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    border: '1.5px solid var(--border-default)',
    flexShrink: 0,
  },
  avatarPlaceholder: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    background: 'var(--bg-overlay)',
    border: '1.5px solid var(--border-default)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    flexShrink: 0,
  },
  userInfo: {
    overflow: 'hidden',
  },
  userName: {
    fontSize: '12px',
    fontWeight: '500',
    color: 'var(--text-primary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  userBadge: {
    fontSize: '10px',
    color: 'var(--accent-primary)',
    fontWeight: '500',
  },
  logoutBtn: {
    width: '28px',
    height: '28px',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-tertiary)',
    cursor: 'pointer',
    border: 'none',
    background: 'none',
    flexShrink: 0,
    transition: 'color var(--transition-fast)',
  },
}
