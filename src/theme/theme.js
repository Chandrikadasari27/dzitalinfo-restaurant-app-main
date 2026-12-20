export const themes = {
  light: {
    mode: 'light',
    background: '#FAF6F1',
    surface: '#FFFFFF',
    surfaceAlt: '#F3ECE3',
    surfaceElevated: '#FFFDF9',

    // Translucent / frosted glass layers for light mode
    glassBg: 'rgba(255, 253, 249, 0.78)',
    glassHeader: 'rgba(255, 255, 255, 0.72)',
    glassBorder: 'rgba(217, 72, 15, 0.16)',
    glassTint: 'rgba(255, 237, 224, 0.65)',
    toggleTrack: 'rgba(20, 40, 71, 0.08)',
    toggleThumb: '#FFFFFF',

    border: '#E6DDD0',
    borderSubtle: 'rgba(15, 23, 42, 0.07)',

    text: '#0F172A',
    textSecondary: '#4F5A6E',
    textMuted: '#8D96A6',

    primary: '#EA580C',
    primaryHover: '#C2410C',
    primaryText: '#FFFFFF',
    primarySoft: '#FFEDD5',
    primaryGlow: 'rgba(234, 88, 12, 0.18)',

    secondary: '#14284B',
    secondaryText: '#FFFFFF',
    secondarySoft: '#E3E9F5',

    accent: '#F59E0B',
    danger: '#DC2626',
    success: '#16A34A',
    warning: '#D97706',

    shadow: '#14284B',
    overlay: 'rgba(15, 23, 42, 0.42)',

    badgeSuccessBg: '#DCFCE7',
    badgeSuccessText: '#166534',
    badgeInfoBg: '#FFEDD5',
    badgeInfoText: '#9A3412',
  },

  dark: {
    mode: 'dark',
    background: '#0C111D',
    surface: '#141C2E',
    surfaceAlt: '#1C2740',
    surfaceElevated: '#22304F',

    // Translucent / frosted glass layers for dark mode
    glassBg: 'rgba(20, 28, 46, 0.76)',
    glassHeader: 'rgba(12, 17, 29, 0.78)',
    glassBorder: 'rgba(251, 122, 47, 0.24)',
    glassTint: 'rgba(251, 122, 47, 0.14)',
    toggleTrack: 'rgba(255, 255, 255, 0.12)',
    toggleThumb: '#FB7A2F',

    border: '#2B3858',
    borderSubtle: 'rgba(255, 255, 255, 0.08)',

    text: '#F4F6FB',
    textSecondary: '#A8B3C9',
    textMuted: '#727E99',

    primary: '#FB7A2F',
    primaryHover: '#EA580C',
    primaryText: '#1C0900',
    primarySoft: '#3A1E10',
    primaryGlow: 'rgba(251, 122, 47, 0.24)',

    secondary: '#8DB0FF',
    secondaryText: '#0B1430',
    secondarySoft: '#1B2547',

    accent: '#FBBF24',
    danger: '#F87171',
    success: '#4ADE80',
    warning: '#FBBF24',

    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.65)',

    badgeSuccessBg: '#14532D',
    badgeSuccessText: '#BBF7D0',
    badgeInfoBg: '#3A1E10',
    badgeInfoText: '#FDBA74',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const fonts = {
  regular: 'Poppins_400Regular',
  semiBold: 'Poppins_600SemiBold',
  extraBold: 'Poppins_800ExtraBold',
};

export function getTheme(mode = 'light') {
  return mode === 'dark' ? themes.dark : themes.light;
}