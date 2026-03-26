import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const SIDEBAR_WIDTH = 240;

const NAV_ITEMS = [
  { label: 'Home', path: '/home', active: true },
  { label: 'About', path: '/about', active: true },
];

const SECTIONS = [
  { label: 'Section 1: Attitudes & Preferences', path: '/attitudes', active: true },
  { label: 'Section 2: Vehicles & Residential', path: null, active: false },
  { label: 'Section 3: Travel Patterns', path: null, active: false },
  { label: 'Section 4: Mobility Services', path: null, active: false },
  { label: 'Section 5: Autonomous Vehicles', path: null, active: false },
  { label: 'Section 6: Stated Preference', path: null, active: false },
  { label: 'Section 7: Sample Characteristics', path: null, active: false },
];

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div
      style={{
        width: SIDEBAR_WIDTH,
        background: '#2c3e50',
        color: 'white',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
      }}
    >
      {/* Logo / Title area */}
      <div
        style={{
          padding: '24px 16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginBottom: '4px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          TOMNET / D-STOP
        </div>
        <div style={{ fontSize: '18px', fontWeight: 700, color: 'white', lineHeight: '1.3' }}>
          T4 Survey Dashboard
        </div>
        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
          Transformative Technologies in Transportation
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '16px 0', flexGrow: 1 }}>
        {/* Main nav links */}
        <div style={{ padding: '0 8px', marginBottom: '8px' }}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'block',
                padding: '10px 12px',
                borderRadius: '6px',
                color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: isActive ? 600 : 400,
                marginBottom: '2px',
                transition: 'background 0.15s, color 0.15s',
              })}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Sections divider */}
        <div
          style={{
            padding: '8px 20px 6px',
            fontSize: '11px',
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fontWeight: 600,
          }}
        >
          Survey Sections
        </div>

        <div style={{ padding: '0 8px' }}>
          {SECTIONS.map((section, idx) =>
            section.active && section.path ? (
              <NavLink
                key={idx}
                to={section.path}
                style={({ isActive }) => ({
                  display: 'block',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
                  background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  textDecoration: 'none',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 400,
                  marginBottom: '2px',
                  lineHeight: '1.4',
                  transition: 'background 0.15s, color 0.15s',
                })}
                onClick={() => setMobileOpen(false)}
              >
                {section.label}
              </NavLink>
            ) : (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  color: 'rgba(255,255,255,0.3)',
                  fontSize: '13px',
                  marginBottom: '2px',
                  lineHeight: '1.4',
                  cursor: 'default',
                }}
              >
                <span style={{ flexGrow: 1 }}>{section.label}</span>
                <span
                  style={{
                    fontSize: '10px',
                    background: 'rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.4)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    marginLeft: '6px',
                    flexShrink: 0,
                  }}
                >
                  Soon
                </span>
              </div>
            )
          )}
        </div>
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.35)',
        }}
      >
        &copy; {new Date().getFullYear()} TOMNET UTC
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'Arial, sans-serif' }}>
      {/* Desktop sidebar */}
      <div
        style={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          height: '100vh',
          position: 'sticky',
          top: 0,
        }}
        className="desktop-sidebar"
      >
        {sidebarContent}
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: mobileOpen ? 0 : -SIDEBAR_WIDTH,
          height: '100vh',
          zIndex: 1001,
          transition: 'left 0.25s ease',
        }}
        className="mobile-drawer"
      >
        {sidebarContent}
      </div>

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Top bar */}
        <div
          style={{
            background: 'white',
            borderBottom: '1px solid #e0e0e0',
            padding: '0 24px',
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
        >
          {/* Hamburger (mobile) */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              marginRight: '12px',
              color: '#2c3e50',
            }}
            className="hamburger-btn"
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect y="4" width="22" height="2" rx="1" fill="currentColor" />
              <rect y="10" width="22" height="2" rx="1" fill="currentColor" />
              <rect y="16" width="22" height="2" rx="1" fill="currentColor" />
            </svg>
          </button>

          <div style={{ fontSize: '16px', fontWeight: 600, color: '#2c3e50' }}>
            T4 Survey — Transformative Technologies in Transportation
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#f5f6fa' }}>
          {children}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .hamburger-btn { display: block !important; }
        }
      `}</style>
    </div>
  );
};

export default Layout;
