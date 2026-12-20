import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/appStyles';
import { formatINR } from '../../utils/formatCurrency';

const NIGHTS = 3;

const ROOMS = [
  {
    id: '1',
    name: 'Deluxe King Suite',
    rating: '4.9',
    price: 4500,
    amenities: 'King Bed • Free Wi-Fi • Balcony • Pool Access',
  },
  {
    id: '2',
    name: 'Executive Ocean Suite',
    rating: '4.8',
    price: 6800,
    amenities: 'Ocean View • King Bed • Breakfast Included • Lounge',
  },
];

export default function BookRoomsScreen({
  theme,
  branch = '',
  mobile = '',
  clientCode = '',
}) {
  const [bookingNotice, setBookingNotice] = useState('');

  const handleReserve = (room) => {
    const total = room.price * NIGHTS;
    setBookingNotice(
      `Reserved ${room.name} (${NIGHTS} nights • ${formatINR(total)})`
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {bookingNotice ? (
        <View
          style={[
            styles.noticeBox,
            { backgroundColor: theme.surface, borderColor: theme.primary },
          ]}
        >
          <Text style={[styles.noticeText, { color: theme.text }]}>
            ✅ {bookingNotice}
          </Text>
        </View>
      ) : null}

      {/* Date & Guest Bar */}
      <View style={styles.filterBar}>
        <View
          style={[
            styles.filterChip,
            { backgroundColor: theme.surface, borderColor: theme.border, flex: 2 },
          ]}
        >
          <Text style={[styles.filterText, { color: theme.text }]}>
            📅 Dec 14 – Dec 17 ({NIGHTS} Nights)
          </Text>
        </View>
        <View
          style={[
            styles.filterChip,
            { backgroundColor: theme.surface, borderColor: theme.border, flex: 1 },
          ]}
        >
          <Text style={[styles.filterText, { color: theme.text }]}>
            👤 2 Adults
          </Text>
        </View>
      </View>

      {ROOMS.map((room) => {
        const stayTotal = room.price * NIGHTS;
        return (
          <View
            key={room.id}
            style={[
              styles.roomCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.imageBanner, { backgroundColor: theme.surfaceAlt }]}>
              <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>
                🛏 {room.name} Preview
              </Text>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.titleRow}>
                <Text style={[styles.roomName, { color: theme.text }]}>
                  {room.name}
                </Text>
                <Text style={[styles.price, { color: theme.text }]}>
                  {formatINR(room.price)}
                  <Text style={[styles.perNight, { color: theme.textSecondary }]}>
                    {' '}
                    / night
                  </Text>
                </Text>
              </View>

              <Text style={styles.rating}>⭐ {room.rating}</Text>
              <Text style={[styles.amenities, { color: theme.textSecondary }]}>
                {room.amenities}
              </Text>
              <Text style={[styles.stayTotal, { color: theme.textSecondary }]}>
                {NIGHTS} nights total: {formatINR(stayTotal)}
                {clientCode ? ` • DB: ${clientCode}` : ''}
              </Text>

              <TouchableOpacity
                onPress={() => handleReserve(room)}
                style={[styles.reserveBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.reserveText}>Reserve Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md },
  noticeBox: {
    padding: spacing.sm + 4,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  noticeText: { fontSize: 13, fontWeight: '700' },
  filterBar: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  filterChip: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterText: { fontSize: 12, fontWeight: '600' },
  roomCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imageBanner: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: spacing.md },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomName: { fontSize: 16, fontWeight: '800' },
  price: { fontSize: 16, fontWeight: '800' },
  perNight: { fontSize: 12, fontWeight: '400' },
  rating: { fontSize: 12, color: '#D97706', fontWeight: '700', marginTop: 2 },
  amenities: { fontSize: 12, marginTop: 6, marginBottom: 6 },
  stayTotal: { fontSize: 12, fontWeight: '600', marginBottom: 12 },
  reserveBtn: {
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  reserveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});