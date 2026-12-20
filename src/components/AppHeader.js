import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme/theme';
import { useAppTheme } from '../theme/ThemeProvider';

export default function AppHeader({
  title = 'MVInn Hotel',
  subtitle = '',
  rightActionLabel = 'Logout',
  onRightAction,
  showThemeToggle = true,
}) {
  const { theme, mode, toggleTheme } = useAppTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: theme.secondary,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.left}>
        <View
          style={[
            styles.accentBar,
            { backgroundColor: theme.primary },
          ]}
        />
        <View style={styles.titleWrap}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: theme.secondaryText }]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[styles.subtitle, { color: theme.secondarySoft }]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        {showThemeToggle ? (
          <Pressable
            onPress={toggleTheme}
            style={({ pressed }) => [
              styles.pillBtn,
              {
                backgroundColor: 'rgba(255,255,255,0.14)',
                borderColor: 'rgba(255,255,255,0.24)',
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.pillText, { color: theme.secondaryText }]}>
              {mode === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </Text>
          </Pressable>
        ) : null}

        {onRightAction ? (
          <Pressable
            onPress={onRightAction}
            style={({ pressed }) => [
              styles.pillBtn,
              {
                backgroundColor: theme.primary,
                borderColor: theme.primary,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.pillText, { color: theme.primaryText }]}>
              {rightActionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 6,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm + 2,
  },
  accentBar: {
    width: 4,
    height: 30,
    borderRadius: radii.pill,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 17,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 4,
  },
  pillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  pillText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});