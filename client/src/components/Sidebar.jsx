import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, UserPlus, Users, Vote, Briefcase, Clock,
  CheckSquare, FileText, BarChart2, BookUser, Settings,
  HelpCircle, ExternalLink, X
} from 'lucide-react';
import { api } from '../services/api';

const NAV_BG     = '#0f1f3d';
const NAV_HOVER  = '#162850';
const NAV_ACTIVE = '#1e3a8a';
const NAV_BORDER = '#1e3465';

const menuItems = [
  { name: 'Dashboard',         path: '/',            icon: LayoutDashboard, end: true  },
  { name: 'Role Assignment',   path: '/assignment',  icon: UserPlus                    },
  { name: 'Employees',         path: '/employees',   icon: Users                       },
  { name: 'Elections',         path: '/elections',   icon: Vote                        },
  { name: 'Duty Deployments',  path: '/deployments', icon: Briefcase                   },
  { name: 'Pending Approvals', path: '/pending',     icon: Clock,        badge: true   },
  { name: 'Approved Roles',    path: '/approved',    icon: CheckSquare                 },
  { name: 'Audit Logs',        path: '/audit-logs',  icon: FileText                    },
  { name: 'Reports',           path: '/reports',     icon: BarChart2                   },
  { name: 'Directory',         path: '/directory',   icon: BookUser                    },
  { name: 'Settings',          path: '/settings',    icon: Settings                    },
];

/* ─── NavItem ────────────────────────────────────────────────── */
function NavItem({ item, pendingCount, closeSidebar }) {
  const Icon = item.icon;
  const [hovered, setHovered] = useState(false);

  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={closeSidebar}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '9px 12px',
        borderRadius: 8,
        marginBottom: 2,
        textDecoration: 'none',
        fontSize: 13,
        fontWeight: isActive ? 600 : 400,
        color: isActive ? '#ffffff' : hovered ? '#e2e8f0' : 'rgba(226,232,240,0.65)',
        backgroundColor: isActive ? NAV_ACTIVE : hovered ? NAV_HOVER : 'transparent',
        transition: 'all 0.15s ease',
        cursor: 'pointer',
      })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {({ isActive }) => (
        <>
          <Icon
            size={16}
            style={{ color: isActive ? '#93c5fd' : 'rgba(148,163,184,0.75)', flexShrink: 0 }}
          />
          <span style={{ flex: 1 }}>{item.name}</span>
          {item.badge && pendingCount > 0 && (
            <span style={{
              backgroundColor: '#ef4444',
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              borderRadius: 9999,
              padding: '1px 6px',
              minWidth: 18,
              textAlign: 'center',
              lineHeight: 1.6,
            }}>
              {pendingCount}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

/* ─── Sidebar ────────────────────────────────────────────────── */
export const Sidebar = ({ isOpen, closeSidebar }) => {
  const [pendingCount, setPendingCount] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Update isMobile on resize
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Fetch pending count
  useEffect(() => {
    api.getRoleAssignments('PENDING')
      .then(res => setPendingCount((res.data || []).length))
      .catch(() => {});
  }, []);

  const sidebarStyle = {
    backgroundColor: NAV_BG,
    borderRight: `1px solid ${NAV_BORDER}`,
    width: 240,
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    height: '100%',
    // On mobile → fixed overlay; on desktop → static in-flow
    ...(isMobile ? {
      position: 'fixed',
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 50,
      transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
      transition: 'transform 0.3s ease',
    } : {
      position: 'relative',
      transform: 'none',
      transition: 'none',
    }),
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isMobile && isOpen && (
        <div
          onClick={closeSidebar}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            backgroundColor: 'rgba(0,0,0,0.55)',
          }}
        />
      )}

      <aside style={sidebarStyle}>

        {/* ── Mobile close button only ── */}
        {isMobile && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 14px', borderBottom: `1px solid ${NAV_BORDER}` }}>
            <button
              onClick={closeSidebar}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#8fa3c7', padding: 4, borderRadius: 6 }}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* ── Section label ── */}
        <div style={{
          padding: '14px 20px 6px',
          color: '#4a6380',
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}>
          Main Menu
        </div>

        {/* ── Nav items ── */}
        <nav style={{ flex: 1, padding: '0 10px 12px' }}>
          {menuItems.map(item => (
            <NavItem
              key={item.path}
              item={item}
              pendingCount={pendingCount}
              closeSidebar={isMobile ? closeSidebar : undefined}
            />
          ))}
        </nav>

        {/* ── Need Help card ── */}
        <div style={{ padding: '0 12px 12px' }}>
          <div style={{
            backgroundColor: '#162850',
            border: `1px solid ${NAV_BORDER}`,
            borderRadius: 10,
            padding: '14px 14px 12px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <HelpCircle size={14} style={{ color: '#60a5fa', flexShrink: 0 }} />
              <span style={{ color: '#e2e8f0', fontSize: 12, fontWeight: 700 }}>Need Help?</span>
            </div>
            <p style={{ color: '#8fa3c7', fontSize: 11, margin: '0 0 10px', lineHeight: 1.5 }}>
              Access user manuals and support resources.
            </p>
            <a
              href="#"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                backgroundColor: '#1e3a8a',
                border: '1px solid #2563eb',
                borderRadius: 7,
                padding: '7px 0',
                color: '#93c5fd',
                fontSize: 12,
                fontWeight: 600,
                textDecoration: 'none',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              Visit Help Center <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* ── Footer ── */}
        <div style={{
          padding: '10px 14px',
          borderTop: `1px solid ${NAV_BORDER}`,
          color: '#4a6380',
          fontSize: 9.5,
          textAlign: 'center',
          lineHeight: 1.5,
        }}>
          © 2026 State Electon Commission, Tripura.<br />All rights reserved.
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
