import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme/theme';
import { useAppTheme } from '../theme/ThemeProvider';

export default function GlassSegmentedToggle({
  options = [],
  value,
  onChange,
  compact = false,
}) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: theme.glassBg,
          borderColor: theme.glassBorder,
        },
        compact && styles.trackCompact,
      ]}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={String(opt.value)}
            onPress={() => onChange?.(opt.value)}
            style={({ pressed }) => [
              styles.option,
              compact && styles.optionCompact,
              active && {
                backgroundColor: theme.primary,
                shadowColor: theme.primary,
                shadowOpacity: 0.25,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 3 },
                elevation: 2,
              },
              pressed && !active && {
                backgroundColor: theme.glassTint,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                compact && styles.labelCompact,
                {
                  color: active ? theme.primaryText : theme.textSecondary,
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
    gap: 4,
  },
  trackCompact: {
    padding: 3,
    gap: 2,
  },
  option: {
    flex: 1,
    paddingVertical: spacing.sm + 1,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCompact: {
    flex: 0,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  labelCompact: {
    fontSize: 11,
  },
});