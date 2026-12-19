import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { spacing } from '../theme/theme';

const NAV_ITEMS = [
  { key: 'Dashboard', label: 'Dashboard', badge: 'Hub' },
  { key: 'OrderFood', label: 'Order Food & Dining', badge: 'POS' },
  { key: 'BookRooms', label: 'Book a Room', badge: 'Hotel' },
  { key: 'History', label: 'History & Activity', badge: 'Logs' },
  { key: 'Logins', label: 'Master • Logins', badge: 'Admin' },
];

export default function AppLayout({
  title = 'Dashboard',
  activeRoute = 'Dashboard',
  onNavigate,
  onLogout,
  theme,
  onToggleTheme,
  user = '',
  mobile = '',
  clientCode = '',
  children,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleSelectRoute = (route) => {
    setDrawerOpen(false);
    onNavigate?.(route);
  };

  const handleLogout = () => {
    setDrawerOpen(false);
    setProfileOpen(false);
    onLogout?.();
  };

  const renderSidebarContent = () => (
    <View style={[styles.sidebar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.brandBox}>
        <Text style={[styles.brandTitle, { color: theme.text }]}>Dzitalinfo</Text>
        <Text style={[styles.brandSub, { color: theme.textSecondary }]}>
          Restaurant & Hotel
        </Text>
        {clientCode ? (
          <View style={[styles.codePill, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
            <Text style={[styles.codeText, { color: theme.textSecondary }]} numberOfLines={1}>
              DB: {clientCode}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const active = activeRoute === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => handleSelectRoute(item.key)}
              style={[
                styles.navItem,
                active && { backgroundColor: theme.primary },
              ]}
            >
              <Text
                style={[
                  styles.navLabel,
                  { color: active ? theme.primaryText : theme.text },
                ]}
              >
                {item.label}
              </Text>
              <Text
                style={[
                  styles.navBadge,
                  {
                    color: active ? theme.primaryText : theme.textSecondary,
                    opacity: active ? 0.9 : 0.75,
                  },
                ]}
              >
                {item.badge}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.sidebarFooter, { borderColor: theme.border }]}>
        <TouchableOpacity
          onPress={onToggleTheme}
          style={[styles.footerBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
        >
          <Text style={[styles.footerBtnText, { color: theme.text }]}>
            Toggle Light/Dark
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.sidebarLogoutBtn, { backgroundColor: '#DC2626' }]}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.bodyRow}>
        {isDesktop && renderSidebarContent()}

        <View style={styles.mainCol}>
          {/* Top Header */}
          <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.headerLeft}>
              {!isDesktop && (
                <TouchableOpacity
                  onPress={() => setDrawerOpen(true)}
                  style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
                >
                  <Text style={[styles.iconBtnText, { color: theme.text }]}>☰</Text>
                </TouchableOpacity>
              )}
              <View>
                <Text style={[styles.headerTitle, { color: theme.text }]}>{title}</Text>
                {clientCode ? (
                  <Text style={[styles.headerMeta, { color: theme.textSecondary }]}>
                    {clientCode}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={onToggleTheme}
                style={[styles.chipBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
              >
                <Text style={[styles.chipText, { color: theme.text }]}>Theme</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setProfileOpen(true)}
                style={[styles.profileBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.profileBtnText, { color: theme.primaryText }]}>
                  {(user || 'Guest').slice(0, 1).toUpperCase()}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Active Screen */}
          <View style={styles.content}>{children}</View>
        </View>
      </View>

      {/* Mobile Sidebar Drawer */}
      <Modal
        visible={!isDesktop && drawerOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.drawerWrap}>{renderSidebarContent()}</View>
          <Pressable style={styles.backdropFlex} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* Top-Right Profile / Logout Menu */}
      <Modal
        visible={profileOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setProfileOpen(false)}
      >
        <Pressable style={styles.menuBackdrop} onPress={() => setProfileOpen(false)}>
          <View
            style={[
              styles.profileCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.profileName, { color: theme.text }]}>
              {user || 'Guest'}
            </Text>
            {mobile ? (
              <Text style={[styles.profileDetail, { color: theme.textSecondary }]}>
                Mobile: {mobile}
              </Text>
            ) : null}
            {clientCode ? (
              <Text style={[styles.profileDetail, { color: theme.textSecondary }]}>
                Client Code: {clientCode}
              </Text>
            ) : null}

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <TouchableOpacity
              onPress={() => {
                setProfileOpen(false);
                handleSelectRoute('History');
              }}
              style={styles.menuAction}
            >
              <Text style={[styles.menuActionText, { color: theme.text }]}>
                My Orders & History
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={[styles.logoutBtn, { backgroundColor: '#DC2626' }]}
            >
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bodyRow: { flex: 1, flexDirection: 'row' },
  sidebar: {
    width: 248,
    borderRightWidth: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  brandBox: { marginBottom: spacing.md },
  brandTitle: { fontSize: 20, fontWeight: '800' },
  brandSub: { fontSize: 12, marginTop: 2 },
  codePill: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  codeText: { fontSize: 12, fontWeight: '600' },
  navList: { gap: 6, flex: 1 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  navLabel: { fontSize: 14, fontWeight: '700' },
  navBadge: { fontSize: 11, fontWeight: '600' },
  sidebarFooter: { borderTopWidth: 1, paddingTop: spacing.sm, gap: 8 },
  footerBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  footerBtnText: { fontSize: 13, fontWeight: '600' },
  sidebarLogoutBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  mainCol: { flex: 1 },
  header: {
    height: 62,
    borderBottomWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: { fontSize: 18, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  headerMeta: { fontSize: 11 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileBtnText: { fontSize: 14, fontWeight: '800' },
  content: { flex: 1 },
  modalBackdrop: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.4)' },
  drawerWrap: { width: 268, height: '100%' },
  backdropFlex: { flex: 1 },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'flex-end',
    paddingTop: 64,
    paddingRight: spacing.md,
  },
  profileCard: {
    width: 260,
    borderRadius: 14,
    borderWidth: 1,
    padding: spacing.md,
  },
  profileName: { fontSize: 16, fontWeight: '800' },
  profileDetail: { fontSize: 12, marginTop: 4 },
  divider: { height: 1, marginVertical: spacing.sm },
  menuAction: { paddingVertical: 8 },
  menuActionText: { fontSize: 14, fontWeight: '600' },
  logoutBtn: {
    marginTop: spacing.xs,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});