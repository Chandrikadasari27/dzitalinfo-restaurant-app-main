import React, { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', tag: 'Hub', icon: '🏠' },
  { id: 'food', label: 'Order Food', tag: 'POS', icon: '🍽️' },
  { id: 'room', label: 'Order Room', tag: 'Hotel', icon: '🛏️' },
  { id: 'history', label: 'History', tag: 'Logs', icon: '🧾' },
];

export default function AppShell({
  activeTab = 'home',
  onSelectTab,
  clientCode = 'mpdggnaz_mvinnhotel',
  user,
  theme = 'light',
  onToggleTheme,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDark = theme === 'dark';
  const bgApp = isDark ? '#0f172a' : '#fffaf5';
  const bgSurface = isDark ? '#111827' : '#ffffff';
  const borderColor = isDark ? '#1f2937' : '#e5e7eb';
  const textMain = isDark ? '#f9fafb' : '#111827';
  const textMuted = isDark ? '#9ca3af' : '#6b7280';
  const accent = '#ea580c';

  const initials = String(user?.name || user?.fullName || 'C')
    .trim()
    .charAt(0)
    .toUpperCase() || 'C';

  const handleNav = (id) => {
    if (onSelectTab) onSelectTab(id);
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: bgApp,
        color: textMain,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Collapsible Sidebar (Desktop toggleable + Mobile drawer) */}
      {sidebarOpen && (
        <aside
          style={{
            width: 248,
            flexShrink: 0,
            background: bgSurface,
            borderRight: `1px solid ${borderColor}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 16,
            position: isMobile ? 'fixed' : 'sticky',
            top: 0,
            left: 0,
            height: '100vh',
            zIndex: 50,
            boxSizing: 'border-box',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>Dzitalinfo</div>
                <div style={{ fontSize: 12, color: textMuted }}>
                  Restaurant &amp; Hotel
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                title="Close sidebar"
                style={{
                  border: `1px solid ${borderColor}`,
                  background: 'transparent',
                  color: textMain,
                  borderRadius: 8,
                  padding: '4px 8px',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                marginTop: 14,
                padding: '8px 10px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                fontSize: 12,
                color: textMuted,
                wordBreak: 'break-all',
              }}
            >
              DB: {clientCode}
            </div>

            <nav style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: 'none',
                      cursor: 'pointer',
                      background: active ? accent : 'transparent',
                      color: active ? '#ffffff' : textMain,
                      fontWeight: active ? 700 : 500,
                      fontSize: 14,
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        opacity: active ? 0.9 : 0.6,
                      }}
                    >
                      {item.tag}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: `1px solid ${borderColor}`,
                  background: 'transparent',
                  color: textMain,
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Toggle Light/Dark
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Logout
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: isMobile ? 76 : 24,
        }}
      >
        {/* Top Bar with Sidebar Toggle */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            background: bgSurface,
            borderBottom: `1px solid ${borderColor}`,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
              style={{
                border: `1px solid ${borderColor}`,
                background: bgApp,
                color: textMain,
                borderRadius: 8,
                padding: '7px 11px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {sidebarOpen ? '☰ Hide Menu' : '☰ Menu'}
            </button>
            <span style={{ fontWeight: 700, fontSize: 15 }}>
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                style={{
                  border: `1px solid ${borderColor}`,
                  background: 'transparent',
                  color: textMain,
                  borderRadius: 8,
                  padding: '6px 10px',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Theme
              </button>
            )}
            <div
              title={user?.name || 'Guest'}
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: '#ffedd5',
                color: accent,
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {initials}
            </div>
          </div>
        </header>

        <main style={{ flex: 1, padding: 16 }}>{children}</main>
      </div>

      {/* Bottom Icon Navigation Bar */}
      {isMobile && (
        <nav
          aria-label="Bottom navigation"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 64,
            background: bgSurface,
            borderTop: `1px solid ${borderColor}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            zIndex: 40,
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: active ? accent : textMuted,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}