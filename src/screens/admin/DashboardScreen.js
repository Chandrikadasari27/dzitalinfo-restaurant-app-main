import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { spacing } from '../../theme/appStyles';

const HUB_CARDS = [
  {
    route: 'OrderFood',
    title: 'Order Food & Dining',
    desc: 'Browse categories, menu items, active tables, and place KOT orders.',
    tag: 'Primary',
  },
  {
    route: 'BookRooms',
    title: 'Book a Room',
    desc: 'Check room availability and manage hotel bookings.',
    tag: 'Hotel',
  },
  {
    route: 'History',
    title: 'History & Activity',
    desc: 'View recent orders, receipts, and reorder past dishes.',
    tag: 'Orders',
  },
  {
    route: 'Logins',
    title: 'Master • Logins',
    desc: 'Inspect registered users and access records.',
    tag: 'Admin',
  },
];

function formatTenantLabel(clientCode = '') {
  const raw = String(clientCode || '').trim();
  if (!raw) return 'Not set';
  const stripped = raw.includes('_') ? raw.split('_').slice(1).join('_') : raw;
  return (stripped || raw).toUpperCase();
}

export default function DashboardScreen({
  user,
  mobile = '',
  clientCode,
  onNavigate,
  onLogout,
  theme,
  promptModuleChoice = true,
  sessionKey = '',
}) {
  const resolvedSessionKey = useMemo(
    () => sessionKey || `${String(clientCode || 'default')}::${String(user || 'guest')}`,
    [clientCode, sessionKey, user]
  );

  const [choiceVisible, setChoiceVisible] = useState(false);
  const [handledSessionKey, setHandledSessionKey] = useState('');

  const tenantLabel = useMemo(() => formatTenantLabel(clientCode), [clientCode]);

  useEffect(() => {
    if (!promptModuleChoice) return;
    if (handledSessionKey !== resolvedSessionKey) {
      setChoiceVisible(true);
    }
  }, [promptModuleChoice, resolvedSessionKey, handledSessionKey]);

  const handleChooseRoute = (route) => {
    setHandledSessionKey(resolvedSessionKey);
    setChoiceVisible(false);
    onNavigate?.(route);
  };

  const handleStayOnDashboard = () => {
    setHandledSessionKey(resolvedSessionKey);
    setChoiceVisible(false);
  };

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: theme.background },
        ]}
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.welcome, { color: theme.textSecondary }]}>
                Welcome back
              </Text>
              <Text style={[styles.userName, { color: theme.text }]}>
                {user || 'Guest'}
              </Text>
              {mobile ? (
                <Text style={[styles.subMeta, { color: theme.textSecondary }]}>
                  {mobile}
                </Text>
              ) : null}
            </View>

            <View style={styles.heroActions}>
              <TouchableOpacity
                onPress={() => setChoiceVisible(true)}
                style={[
                  styles.pillBtn,
                  { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.pillBtnText, { color: theme.text }]}>
                  Switch Mode
                </Text>
              </TouchableOpacity>

              {onLogout ? (
                <TouchableOpacity
                  onPress={onLogout}
                  style={[styles.pillBtn, styles.logoutPill]}
                >
                  <Text style={styles.logoutPillText}>Logout</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* <Text style={[styles.meta, { color: theme.textSecondary }]}>
            Active Client Code: {clientCode || 'Not set'} ({tenantLabel})
          </Text> */}
        </View>

        <View style={styles.grid}>
          {HUB_CARDS.map((card) => (
            <TouchableOpacity
              key={card.route}
              onPress={() => handleChooseRoute(card.route)}
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.cardTop}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>
                  {card.title}
                </Text>
                <View style={[styles.badge, { backgroundColor: theme.surfaceAlt }]}>
                  <Text style={[styles.badgeText, { color: theme.primary }]}>
                    {card.tag}
                  </Text>
                </View>
              </View>
              <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
                {card.desc}
              </Text>
              <Text style={[styles.cardCta, { color: theme.primary }]}>
                Open →
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={choiceVisible}
        transparent
        animationType="fade"
        onRequestClose={handleStayOnDashboard}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.modalEyebrow, { color: theme.primary }]}>
              Choose Workspace
            </Text>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Where do you want to go?
            </Text>
            {/* <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Client: {tenantLabel}
            </Text> */}

            <TouchableOpacity
              onPress={() => handleChooseRoute('OrderFood')}
              style={[styles.choicePrimary, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.choicePrimaryTitle, { color: theme.primaryText || '#FFFFFF' }]}>
                Restaurant (Order Food & Dining)
              </Text>
              <Text style={[styles.choicePrimarySub, { color: theme.primaryText || '#FFFFFF' }]}>
                Tables, categories, cart & KOT
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleChooseRoute('BookRooms')}
              style={[
                styles.choiceSecondary,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.choiceSecondaryTitle, { color: theme.text }]}>
                Hotel (Book a Room)
              </Text>
              <Text style={[styles.choiceSecondarySub, { color: theme.textSecondary }]}>
                Room availability & bookings
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleStayOnDashboard}
              style={styles.stayBtn}
            >
              <Text style={[styles.stayBtnText, { color: theme.textSecondary }]}>
                Stay on Dashboard
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: { padding: spacing.lg, gap: spacing.md },
  hero: {
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  pillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillBtnText: { fontSize: 12, fontWeight: '700' },
  logoutPill: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  logoutPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  welcome: { fontSize: 13, fontWeight: '600' },
  userName: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  subMeta: { fontSize: 12, marginTop: 2 },
  meta: { fontSize: 13, marginTop: 10 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  card: {
    flexGrow: 1,
    flexBasis: 260,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: { fontSize: 17, fontWeight: '800', flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  cardDesc: { fontSize: 13, lineHeight: 19 },
  cardCta: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.lg,
    gap: 10,
  },
  modalEyebrow: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  modalTitle: { fontSize: 20, fontWeight: '800' },
  modalSub: { fontSize: 13, marginBottom: 4 },
  choicePrimary: {
    padding: 14,
    borderRadius: 12,
    gap: 2,
  },
  choicePrimaryTitle: { fontSize: 15, fontWeight: '800' },
  choicePrimarySub: { fontSize: 12, opacity: 0.9 },
  choiceSecondary: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 2,
  },
  choiceSecondaryTitle: { fontSize: 15, fontWeight: '800' },
  choiceSecondarySub: { fontSize: 12 },
  stayBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  stayBtnText: { fontSize: 13, fontWeight: '700' },
});