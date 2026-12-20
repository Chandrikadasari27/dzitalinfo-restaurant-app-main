import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme/theme';
import { useAppTheme } from '../theme/ThemeProvider';
import GlassSegmentedToggle from './GlassSegmentedToggle';

export function GlassTopBar({
  title = 'MVInn Hotel',
  subtitle = '',
  badge = '',
  rightActionLabel = 'Logout',
  onRightAction,
}) {
  const { theme, preference, setPreference } = useAppTheme();

  return (
    <View
      style={[
        styles.topBar,
        {
          backgroundColor: theme.glassHeader,
          borderBottomColor: theme.glassBorder,
        },
      ]}
    >
      <View style={styles.brandRow}>
        <View
          style={[
            styles.orb,
            {
              backgroundColor: theme.primarySoft,
              borderColor: theme.primary,
            },
          ]}
        >
          <View style={[styles.orbDot, { backgroundColor: theme.primary }]} />
        </View>

        <View style={styles.brandText}>
          <View style={styles.titleLine}>
            <Text
              numberOfLines={1}
              style={[styles.title, { color: theme.text }]}
            >
              {title}
            </Text>
            {badge ? (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor: theme.primarySoft,
                    borderColor: theme.glassBorder,
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: theme.primary }]}>
                  {badge}
                </Text>
              </View>
            ) : null}
          </View>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[styles.subtitle, { color: theme.textSecondary }]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.controls}>
        <GlassSegmentedToggle
          compact
          value={preference}
          onChange={setPreference}
          options={[
            { label: '☀', value: 'light' },
            { label: 'Auto', value: 'system' },
            { label: '☾', value: 'dark' },
          ]}
        />

        {onRightAction ? (
          <Pressable
            onPress={onRightAction}
            style={({ pressed }) => [
              styles.actionPill,
              {
                backgroundColor: theme.glassTint,
                borderColor: theme.glassBorder,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.actionPillText, { color: theme.primary }]}>
              {rightActionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function GlassActionDock({
  summary,
  detail,
  ctaLabel = 'Checkout',
  onPress,
  disabled = false,
}) {
  const { theme } = useAppTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.dock,
        {
          backgroundColor: theme.glassBg,
          borderColor: theme.glassBorder,
          shadowColor: theme.shadow,
        },
        pressed && !disabled && styles.pressed,
        disabled && { opacity: 0.5 },
      ]}
    >
      <View style={styles.dockLeft}>
        <Text
          numberOfLines={1}
          style={[styles.dockSummary, { color: theme.text }]}
        >
          {summary}
        </Text>
        {detail ? (
          <Text
            numberOfLines={1}
            style={[styles.dockDetail, { color: theme.textSecondary }]}
          >
            {detail}
          </Text>
        ) : null}
      </View>

      <View style={[styles.dockCta, { backgroundColor: theme.primary }]}>
        <Text style={[styles.dockCtaText, { color: theme.primaryText }]}>
          {ctaLabel} →
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm + 2,
  },
  orb: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
  },
  brandText: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  tagText: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    marginTop: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  actionPillText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  dock: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.sm + 4,
    borderRadius: radii.xl,
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  dockLeft: {
    flex: 1,
  },
  dockSummary: {
    fontFamily: fonts.extraBold,
    fontSize: 14,
  },
  dockDetail: {
    fontFamily: fonts.regular,
    fontSize: 11,
  },
  dockCta: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
  dockCtaText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.98 }],
  },
});