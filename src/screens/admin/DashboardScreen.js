import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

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

export default function DashboardScreen({ user, clientCode, onNavigate, theme }) {
  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
    >
      <View
        style={[
          styles.hero,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.welcome, { color: theme.textSecondary }]}>
          Welcome back
        </Text>
        <Text style={[styles.userName, { color: theme.text }]}>
          {user || 'Guest'}
        </Text>
        <Text style={[styles.meta, { color: theme.textSecondary }]}>
          Active Client Code: {clientCode || 'Not set'}
        </Text>
      </View>

      <View style={styles.grid}>
        {HUB_CARDS.map((card) => (
          <TouchableOpacity
            key={card.route}
            onPress={() => onNavigate?.(card.route)}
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
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  hero: {
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
  },
  welcome: { fontSize: 13, fontWeight: '600' },
  userName: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  meta: { fontSize: 13, marginTop: 6 },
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
});