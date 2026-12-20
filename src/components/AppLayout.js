import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';

let LucideIcons = null;
try {
  LucideIcons = require('lucide-react-native');
} catch (_) {
  LucideIcons = null;
}

const SIDEBAR_ITEMS = [
  { route: 'Dashboard', label: 'Dashboard', tag: 'Hub', iconName: 'Home', fallback: '⌂' },
  { route: 'OrderFood', label: 'Order Food & Dining', tag: 'POS', iconName: 'Utensils', fallback: '🍽' },
  { route: 'BookRooms', label: 'Book a Room', tag: 'Hotel', iconName: 'BedDouble', fallback: '🛏' },
  { route: 'History', label: 'History & Activity', tag: 'Logs', iconName: 'ReceiptText', fallback: '🧾' },
  { route: 'Logins', label: 'Master • Logins', tag: 'Admin', iconName: 'UserRound', fallback: '👤' },
];

const BOTTOM_ITEMS = [
  { route: 'Dashboard', label: 'Home', iconName: 'Home', fallback: '⌂' },
  { route: 'OrderFood', label: 'Order Food', iconName: 'Utensils', fallback: '🍽' },
  { route: 'BookRooms', label: 'Order Room', iconName: 'BedDouble', fallback: '🛏' },
  { route: 'History', label: 'History', iconName: 'ReceiptText', fallback: '🧾' },
];

function OutlineIcon({ name, fallback, color, size = 22 }) {
  const IconComp = LucideIcons?.[name];
  if (IconComp) {
    return <IconComp color={color} size={size} strokeWidth={1.9} />;
  }
  return (
    <Text
      style={{
        color,
        fontSize: size,
        lineHeight: size + 2,
        fontWeight: '400',
      }}
    >
      {fallback}
    </Text>
  );
}

export default function AppLayout({
  title = 'Dashboard',
  activeRoute = 'Dashboard',
  onNavigate,
  onLogout,
  theme,
  themeMode = 'light',
  onToggleTheme,
  user = 'Guest',
  mobile = '',
  clientCode = '',
  children,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  const isDark =
    themeMode === 'dark' ||
    String(theme?.background || '').toLowerCase() === '#0f172a' ||
    String(theme?.background || '').toLowerCase() === '#111827';

  const bg = theme?.background || (isDark ? '#0f172a' : '#fffaf5');
  const surface = theme?.surface || (isDark ? '#111827' : '#ffffff');
  const border = theme?.border || (isDark ? '#1f2937' : '#e5e7eb');
  const text = theme?.text || (isDark ? '#f9fafb' : '#111827');
  const textSecondary = theme?.textSecondary || (isDark ? '#9ca3af' : '#6b7280');
  const primary = theme?.primary || '#ea580c';

  const inactiveBottomIconColor = isDark ? '#ffffff' : '#374151';
  const activeBottomIconColor = primary;

  const initial = String(user || 'C').trim().charAt(0).toUpperCase() || 'C';
  const positionMode = Platform.OS === 'web' ? 'fixed' : 'absolute';

  const go = (route) => {
    onNavigate?.(route);
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      {sidebarOpen && isMobile && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setSidebarOpen(false)}
          accessibilityLabel="Close sidebar backdrop"
          style={[styles.backdrop, { position: positionMode }]}
        />
      )}

      {sidebarOpen && (
        <View
          style={[
            styles.sidebar,
            {
              backgroundColor: surface,
              borderRightColor: border,
              zIndex: 60,
            },
            isMobile && [styles.sidebarOverlay, { position: positionMode }],
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.sidebarScroll}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <View style={styles.brandRow}>
                <View>
                  <Text style={[styles.brandTitle, { color: text }]}>Dzitalinfo</Text>
                  <Text style={[styles.brandSub, { color: textSecondary }]}>
                    Restaurant &amp; Hotel
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setSidebarOpen(false)}
                  accessibilityLabel="Close sidebar"
                  style={[styles.smallBtn, { borderColor: border, backgroundColor: bg }]}
                >
                  <OutlineIcon name="Menu" fallback="☰" color={text} size={18} />
                </TouchableOpacity>
              </View>

              {!!clientCode && (
                <View style={[styles.dbBox, { borderColor: border }]}>
                  <Text style={[styles.dbText, { color: textSecondary }]}>
                    DB: {clientCode}
                  </Text>
                </View>
              )}

              <View style={styles.navList}>
                {SIDEBAR_ITEMS.map((item) => {
                  const active = activeRoute === item.route;
                  const itemColor = active ? '#ffffff' : text;
                  return (
                    <TouchableOpacity
                      key={item.route}
                      onPress={() => go(item.route)}
                      style={[
                        styles.navItem,
                        { backgroundColor: active ? primary : 'transparent' },
                      ]}
                    >
                      <View style={styles.navLeft}>
                        <OutlineIcon
                          name={item.iconName}
                          fallback={item.fallback}
                          color={active ? '#ffffff' : primary}
                          size={18}
                        />
                        <Text style={[styles.navLabel, { color: itemColor }]}>
                          {item.label}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.navTag,
                          { color: active ? '#ffedd5' : textSecondary },
                        ]}
                      >
                        {item.tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.footerActions}>
              {!!mobile && (
                <Text style={[styles.mobileMeta, { color: textSecondary }]}>{mobile}</Text>
              )}
              {onToggleTheme && (
                <TouchableOpacity
                  onPress={onToggleTheme}
                  style={[styles.actionBtn, { borderColor: border }]}
                >
                  <Text style={[styles.actionText, { color: text }]}>Toggle Light/Dark</Text>
                </TouchableOpacity>
              )}
              {onLogout && (
                <TouchableOpacity
                  onPress={onLogout}
                  style={[
                    styles.actionBtn,
                    { backgroundColor: '#dc2626', borderColor: '#dc2626' },
                  ]}
                >
                  <Text style={[styles.actionText, { color: '#ffffff' }]}>Logout</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      )}

      <View style={styles.mainColumn}>
        <View
          style={[styles.header, { backgroundColor: surface, borderBottomColor: border }]}
        >
          <View style={styles.headerLeft}>
            {!sidebarOpen && (
              <TouchableOpacity
                onPress={() => setSidebarOpen(true)}
                accessibilityLabel="Open sidebar"
                style={[styles.smallBtn, { borderColor: border, backgroundColor: bg }]}
              >
                <OutlineIcon name="Menu" fallback="☰" color={text} size={18} />
              </TouchableOpacity>
            )}
            <View>
              <Text style={[styles.headerTitle, { color: text }]}>{title}</Text>
              {!!clientCode && (
                <Text style={[styles.headerSub, { color: textSecondary }]}>
                  {clientCode}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.headerRight}>
            {onToggleTheme && (
              <TouchableOpacity
                onPress={onToggleTheme}
                style={[styles.smallBtn, { borderColor: border }]}
              >
                <Text style={{ color: text, fontSize: 12, fontWeight: '600' }}>Theme</Text>
              </TouchableOpacity>
            )}
            <View style={[styles.avatar, { backgroundColor: '#ffedd5' }]}>
              <Text style={{ color: primary, fontWeight: '800' }}>{initial}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.content, { paddingBottom: 76 }]}>{children}</View>

        {/* Bottom Icon-Only Navigation Bar */}
        <View
          style={[
            styles.bottomBar,
            { backgroundColor: surface, borderTopColor: border, position: positionMode },
          ]}
        >
          {BOTTOM_ITEMS.map((item) => {
            const active = activeRoute === item.route;
            const iconColor = active ? activeBottomIconColor : inactiveBottomIconColor;
            return (
              <TouchableOpacity
                key={item.route}
                onPress={() => go(item.route)}
                accessibilityLabel={item.label}
                style={[
                  styles.bottomItem,
                  active && { borderTopWidth: 2, borderTopColor: primary },
                ]}
              >
                <OutlineIcon
                  name={item.iconName}
                  fallback={item.fallback}
                  color={iconColor}
                  size={23}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', minHeight: '100vh' },
  backdrop: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    zIndex: 55,
  },
  sidebar: {
    width: 248,
    borderRightWidth: 1,
    height: '100vh',
  },
  sidebarScroll: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 88,
    justifyContent: 'space-between',
  },
  sidebarOverlay: {
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 60,
  },
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: 18, fontWeight: '800' },
  brandSub: { fontSize: 12 },
  dbBox: { marginTop: 12, padding: 8, borderRadius: 8, borderWidth: 1 },
  dbText: { fontSize: 12 },
  navList: { marginTop: 16, gap: 6 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  navLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navLabel: { fontSize: 14, fontWeight: '600' },
  navTag: { fontSize: 11 },
  footerActions: { gap: 8, marginTop: 20 },
  mobileMeta: { fontSize: 12 },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '700' },
  mainColumn: { flex: 1, minWidth: 0, position: 'relative' },
  header: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800' },
  headerSub: { fontSize: 11 },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  bottomBar: {
    bottom: 0,
    left: 0,
    right: 0,
    height: 58,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-around',
    zIndex: 40,
  },
  bottomItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
});