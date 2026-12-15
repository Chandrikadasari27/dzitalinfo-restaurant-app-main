import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

export default function LoginsScreen({ theme }) {
  const [users, setUsers] = useState([
    { id: '1', name: 'Admin Manager', username: 'admin', role: 'Admin', active: true },
    { id: '2', name: 'Front Desk', username: 'reception1', role: 'Reception', active: true },
    { id: '3', name: 'Kitchen KOT', username: 'kitchen_staff', role: 'Restaurant', active: true },
  ]);
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState('Staff');

  const handleAddUser = () => {
    if (!newName.trim() || !newUsername.trim()) return;
    setUsers([
      ...users,
      {
        id: String(Date.now()),
        name: newName.trim(),
        username: newUsername.trim(),
        role: newRole.trim() || 'Staff',
        active: true,
      },
    ]);
    setNewName('');
    setNewUsername('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: theme.text }]}>
        Master / Logins
      </Text>

      {/* Add New Login Form */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Add Staff Login
        </Text>
        <TextInput
          value={newName}
          onChangeText={setNewName}
          placeholder="Full Name"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            { backgroundColor: theme.surfaceAlt, color: theme.text, borderColor: theme.border },
          ]}
        />
        <TextInput
          value={newUsername}
          onChangeText={setNewUsername}
          placeholder="Username"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            { backgroundColor: theme.surfaceAlt, color: theme.text, borderColor: theme.border },
          ]}
        />
        <TextInput
          value={newRole}
          onChangeText={setNewRole}
          placeholder="Role (Admin / Reception / Restaurant)"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            { backgroundColor: theme.surfaceAlt, color: theme.text, borderColor: theme.border },
          ]}
        />
        <TouchableOpacity
          onPress={handleAddUser}
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.addBtnText, { color: theme.primaryText }]}>
            + Create Login
          </Text>
        </TouchableOpacity>
      </View>

      {/* Existing Logins List */}
      {users.map((u) => (
        <View
          key={u.id}
          style={[
            styles.userCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View>
            <Text style={[styles.userName, { color: theme.text }]}>{u.name}</Text>
            <Text style={[styles.userMeta, { color: theme.textSecondary }]}>
              @{u.username} • {u.role}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: theme.badgeSuccessBg }]}>
            <Text style={[styles.badgeText, { color: theme.badgeSuccessText }]}>
              ACTIVE
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md },
  heading: { fontSize: 18, fontWeight: '800', marginBottom: spacing.sm },
  card: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: spacing.sm,
    fontSize: 14,
  },
  addBtn: {
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  addBtnText: { fontWeight: '700', fontSize: 14 },
  userCard: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  userName: { fontSize: 15, fontWeight: '700' },
  userMeta: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },
});