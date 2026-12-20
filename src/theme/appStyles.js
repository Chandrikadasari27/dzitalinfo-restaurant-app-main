import { Platform, StyleSheet } from 'react-native';

// ============================================================================
// 1. DESIGN TOKENS  (Fresh orange #EA580C + slate navy, glass, gradients, motion)
//    All old exports are kept, so your screens keep working.
// ============================================================================
export const fonts = {
  regular: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  medium: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }),
  semiBold: Platform.select({ ios: 'System', android: 'sans-serif-semibold', default: 'System' }),
  extraBold: Platform.select({ ios: 'System', android: 'sans-serif-black', default: 'System' }),
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 20, xl: 24, xxl: 32 };
export const radii = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

export const motion = {
  fast: 140,
  base: 220,
  slow: 340,
  spring: { damping: 18, stiffness: 240, mass: 0.85 },
};

export const themes = {
  light: {
    mode: 'light',
    background: '#F4F5F9',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF7ED',
    surfaceElevated: '#FFFFFF',
    glass: 'rgba(255, 255, 255, 0.72)',
    glassStrong: 'rgba(255, 255, 255, 0.88)',
    glassBorder: 'rgba(31, 38, 51, 0.08)',
    scrim: 'rgba(15, 23, 42, 0.48)',
    text: '#1F2633',
    textSecondary: '#5A6577',
    textMuted: '#8C96A6',
    border: '#E4E8EE',
    borderStrong: '#CBD2DC',
    primary: '#EA580C',
    primaryHover: '#F97316',
    primaryPressed: '#C2410C',
    primaryText: '#FFFFFF',
    primarySoft: 'rgba(234, 88, 12, 0.10)',
    ring: 'rgba(234, 88, 12, 0.28)',
    secondary: '#FFEDD5',
    secondaryHover: '#FED7AA',
    secondaryText: '#9A3412',
    accentGold: '#D97706',
    accentHerb: '#15803D',
    peachSoft: '#FFF7ED',
    peachTint: '#FFEDD5',
    heroStart: '#FB923C',
    heroEnd: '#EA580C',
    shadow: '#0F172A',
    success: '#16A34A',
    warning: '#F59E0B',
    info: '#0EA5E9',
    badgeSuccessBg: '#DCFCE7',
    badgeSuccessText: '#15803D',
    badgeWarnBg: '#FEF3C7',
    badgeWarnText: '#B45309',
    badgeInfoBg: '#FFEDD5',
    badgeInfoText: '#C2410C',
    danger: '#DC2626',
    dangerBg: '#FEE2E2',
  },
  // Dark mode: deep navy base. No brown tones, orange tints are see-through.
  dark: {
    mode: 'dark',
    background: '#0B0F17',
    surface: '#131A26',
    surfaceAlt: '#1A2232',
    surfaceElevated: '#1F293B',
    glass: 'rgba(19, 26, 38, 0.72)',
    glassStrong: 'rgba(24, 33, 48, 0.90)',
    glassBorder: 'rgba(241, 245, 249, 0.10)',
    scrim: 'rgba(2, 6, 23, 0.72)',
    text: '#F1F5F9',
    textSecondary: '#9AA6B8',
    textMuted: '#64748B',
    border: '#253146',
    borderStrong: '#384763',
    primary: '#F97316',
    primaryHover: '#FB923C',
    primaryPressed: '#EA580C',
    primaryText: '#FFFFFF',
    primarySoft: 'rgba(249, 115, 22, 0.16)',
    ring: 'rgba(249, 115, 22, 0.35)',
    secondary: 'rgba(249, 115, 22, 0.16)',
    secondaryHover: 'rgba(249, 115, 22, 0.26)',
    secondaryText: '#FDBA74',
    accentGold: '#F59E0B',
    accentHerb: '#4ADE80',
    peachSoft: 'rgba(249, 115, 22, 0.08)',
    peachTint: 'rgba(249, 115, 22, 0.16)',
    heroStart: '#F97316',
    heroEnd: '#C2410C',
    shadow: '#020617',
    success: '#4ADE80',
    warning: '#FBBF24',
    info: '#38BDF8',
    badgeSuccessBg: 'rgba(74, 222, 128, 0.16)',
    badgeSuccessText: '#4ADE80',
    badgeWarnBg: 'rgba(251, 191, 36, 0.16)',
    badgeWarnText: '#FBBF24',
    badgeInfoBg: 'rgba(249, 115, 22, 0.16)',
    badgeInfoText: '#FDBA74',
    danger: '#F87171',
    dangerBg: 'rgba(248, 113, 113, 0.16)',
  },
};

// ---------- helpers ----------
const isWeb = Platform.OS === 'web';

export const webGlass = (blurPx = 18) =>
  isWeb
    ? { backdropFilter: `blur(${blurPx}px) saturate(160%)`, WebkitBackdropFilter: `blur(${blurPx}px) saturate(160%)` }
    : null;

export const webTransition = (prop = 'all', ms = 180) =>
  isWeb
    ? {
        transitionProperty: prop,
        transitionDuration: `${ms}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : null;

// Gradient: works on web with this helper.
// On phones use <LinearGradient colors={gradientColors(theme)} /> from expo-linear-gradient.
export const webGradient = (from, to, deg = 135) =>
  isWeb ? { backgroundImage: `linear-gradient(${deg}deg, ${from}, ${to})` } : null;

export const gradientColors = (theme = themes.light) => [theme.heroStart, theme.heroEnd];

// Soft orange glow behind important things (active tab, primary button)
export const glow = (color = '#EA580C', opacity = 0.28, radius = 16) => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radius,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
});

// Paste this into your receipt print function so only the receipt prints on web.
export const receiptPrintCSS = `
@media print {
  body * { visibility: hidden; }
  #receipt, #receipt * { visibility: visible; }
  #receipt { position: absolute; left: 0; top: 0; width: 80mm; }
}`;

// ============================================================================
// 2. BASE STYLESHEET
// ============================================================================
export const appStyles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.md, gap: spacing.md },

  // ---------- Typography ----------
  heading: { fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  title: { fontFamily: fonts.extraBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.25 },
  sectionTitle: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 22 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  price: { fontFamily: fonts.extraBold, fontSize: 16, letterSpacing: -0.2 },
  bigPrice: { fontFamily: fonts.extraBold, fontSize: 28, letterSpacing: -0.6 },

  // ---------- Layout ----------
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 4 },

  // ---------- Cards & Hero ----------
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: '#0F172A',
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    ...webTransition('transform, box-shadow, border-color', 200),
  },
  heroCard: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    overflow: 'hidden',
    ...glow('#C2410C', 0.26, 24),
  },
  glassCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
    ...webGlass(18),
  },

  // ---------- Sidebar (your left menu) ----------
  sidebar: {
    width: 280,
    padding: spacing.md,
    gap: spacing.sm,
    borderRightWidth: 1,
    ...webGlass(22),
  },
  sidebarBrand: { fontFamily: fonts.extraBold, fontSize: 22, letterSpacing: -0.4 },
  sidebarItem: {
    minHeight: 52,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    ...webTransition('background-color, transform, box-shadow', 180),
  },
  sidebarItemActive: { ...glow('#EA580C', 0.3, 14) },
  sidebarItemText: { fontFamily: fonts.semiBold, fontSize: 15, flex: 1 },
  sidebarTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  sidebarTagText: { fontFamily: fonts.semiBold, fontSize: 11 },

  // ---------- Glass Header, Floating Nav & Cart ----------
  topGlassBar: {
    minHeight: 64,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    ...webGlass(20),
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
    ...webGlass(22),
  },
  navItem: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 2,
    ...webTransition('background-color, transform, color', 180),
  },
  navPillActive: { borderRadius: radii.pill, ...glow('#EA580C', 0.26, 12) },
  tabIndicator: { position: 'absolute', top: 0, height: 3, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  miniCartBar: {
    minHeight: 64,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
    ...webGlass(20),
    ...webTransition('transform, background-color, border-color', 180),
  },
  cartCount: {
    minWidth: 26,
    height: 26,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },

  // ---------- Section header, search, stats ----------
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
  searchBar: {
    minHeight: 50,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...webGlass(16),
    ...webTransition('border-color, box-shadow', 160),
  },
  statCard: {
    flexGrow: 1,
    flexBasis: 150,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 6,
    ...webTransition('transform, box-shadow', 200),
  },
  statIcon: { width: 40, height: 40, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },

  // ---------- List rows & table tiles (Select Table / Take Away) ----------
  listRow: {
    minHeight: 76,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    overflow: 'hidden',
    ...webTransition('transform, box-shadow, border-color, background-color', 200),
  },
  listRowAccent: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 4, borderRadius: 4 },
  tableTile: {
    flexGrow: 1,
    flexBasis: 150,
    minHeight: 120,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
    ...webTransition('transform, box-shadow, border-color, background-color', 200),
  },
  statusDot: { width: 9, height: 9, borderRadius: radii.pill },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  selectLink: { fontFamily: fonts.semiBold, fontSize: 14 },

  // ---------- Menu item, quantity stepper ----------
  menuItem: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...webTransition('transform, box-shadow, border-color', 200),
  },
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...webTransition('transform, background-color', 140),
  },
  qtyValue: { minWidth: 28, textAlign: 'center', fontFamily: fonts.extraBold, fontSize: 15 },

  // ---------- Receipt (print) ----------
  receipt: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  receiptDivider: { borderTopWidth: 1, borderStyle: 'dashed', marginVertical: spacing.sm },
  receiptLine: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },

  // ---------- History timeline ----------
  timelineRow: { flexDirection: 'row', gap: spacing.md },
  timelineDot: { width: 14, height: 14, borderRadius: radii.pill, marginTop: 4 },
  timelineLine: { width: 2, flex: 1, marginTop: 4, borderRadius: 2 },

  // ---------- Inputs ----------
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radii.sm + 2,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    fontFamily: fonts.regular,
    fontSize: 14,
    ...webTransition('border-color, box-shadow, background-color', 160),
  },

  // ---------- Action Buttons & States ----------
  primaryBtn: {
    minHeight: 50,
    paddingVertical: 11,
    paddingHorizontal: 24,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...glow('#C2410C', 0.26, 14),
    ...webTransition('transform, background-color, box-shadow', 160),
  },
  secondaryBtn: {
    minHeight: 48,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...webTransition('transform, background-color', 160),
  },
  outlineBtn: {
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...webTransition('transform, background-color, border-color', 160),
  },
  dangerBtn: {
    minHeight: 48,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...webTransition('transform, opacity', 160),
  },
  smallActionBtn: {
    minHeight: 40,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...webTransition('transform, background-color', 150),
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    ...webTransition('transform, background-color, border-color', 150),
  },
  btnText: { fontFamily: fonts.semiBold, fontSize: 14 },
  disabledBtn: { opacity: 0.45 },
  hovered: { transform: [{ translateY: -2 }] },
  pressed: { opacity: 0.92, transform: [{ scale: 0.97 }] },

  // ---------- Chips, Badges, Sheets, Modal, Toast, Skeleton ----------
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    ...webTransition('transform, background-color, border-color', 150),
  },
  chipText: { fontFamily: fonts.semiBold, fontSize: 12 },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radii.sm - 2, alignSelf: 'flex-start' },
  badgeText: { fontFamily: fonts.semiBold, fontSize: 11 },
  bottomSheet: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
    ...webGlass(24),
  },
  sheetHandle: { alignSelf: 'center', width: 44, height: 5, borderRadius: radii.pill, marginBottom: spacing.xs },
  modalCard: {
    width: '92%',
    maxWidth: 460,
    alignSelf: 'center',
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: '#0F172A',
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 16 },
    elevation: 14,
    ...webGlass(26),
  },
  toast: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radii.pill,
    shadowColor: '#0F172A',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  skeleton: { borderRadius: radii.md, opacity: 0.7 },
});

// ============================================================================
// 3. THEMED STYLESHEET FACTORY
// ============================================================================
export function createThemedStyles(theme = themes.light) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    screen: { ...appStyles.screen, backgroundColor: theme.background },

    // Sidebar
    sidebar: { ...appStyles.sidebar, backgroundColor: theme.glass, borderRightColor: theme.glassBorder },
    sidebarBrand: { ...appStyles.sidebarBrand, color: theme.text },
    sidebarItem: { ...appStyles.sidebarItem, backgroundColor: 'transparent' },
    sidebarItemHover: { backgroundColor: theme.primarySoft, transform: [{ translateX: 3 }] },
    sidebarItemActive: {
      ...appStyles.sidebarItem,
      ...appStyles.sidebarItemActive,
      backgroundColor: theme.primary,
      shadowColor: theme.primaryPressed,
      ...webGradient(theme.heroStart, theme.heroEnd, 120),
    },
    sidebarItemText: { ...appStyles.sidebarItemText, color: theme.text },
    sidebarItemTextActive: { ...appStyles.sidebarItemText, color: theme.primaryText },
    sidebarTag: { ...appStyles.sidebarTag, backgroundColor: theme.primarySoft },
    sidebarTagText: { ...appStyles.sidebarTagText, color: theme.secondaryText },
    sidebarTagActive: { ...appStyles.sidebarTag, backgroundColor: 'rgba(255,255,255,0.22)' },
    sidebarTagTextActive: { ...appStyles.sidebarTagText, color: theme.primaryText },

    // Header, nav, cart
    topGlassBar: { ...appStyles.topGlassBar, backgroundColor: theme.glass, borderBottomColor: theme.glassBorder },
    avatar: { ...appStyles.avatar, backgroundColor: theme.primarySoft },
    floatingTabBar: {
      ...appStyles.floatingTabBar,
      backgroundColor: theme.glassStrong,
      borderColor: theme.glassBorder,
      shadowColor: theme.shadow,
    },
    navPillActive: { ...appStyles.navPillActive, backgroundColor: theme.primary, shadowColor: theme.primary },
    tabIndicator: { ...appStyles.tabIndicator, backgroundColor: theme.primary },
    miniCartBar: {
      ...appStyles.miniCartBar,
      backgroundColor: theme.glassStrong,
      borderColor: theme.glassBorder,
      shadowColor: theme.shadow,
    },
    cartCount: { ...appStyles.cartCount, backgroundColor: theme.primary },

    // Cards
    surfaceCard: {
      ...appStyles.card,
      backgroundColor: theme.surface,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOpacity: isDark ? 0.38 : 0.07,
      elevation: isDark ? 6 : 3,
    },
    surfaceAltCard: { ...appStyles.card, backgroundColor: theme.surfaceAlt, borderColor: theme.border, shadowOpacity: 0, elevation: 0 },
    glassCard: { ...appStyles.glassCard, backgroundColor: theme.glass, borderColor: theme.glassBorder },
    cardHover: { borderColor: theme.primaryHover, transform: [{ translateY: -2 }] },
    heroCard: {
      ...appStyles.heroCard,
      backgroundColor: theme.primary,
      shadowColor: theme.primaryPressed,
      ...webGradient(theme.heroStart, theme.heroEnd, 135),
    },

    // Search & stats
    searchBar: { ...appStyles.searchBar, backgroundColor: theme.glassStrong, borderColor: theme.border },
    searchBarFocused: { borderColor: theme.primary, shadowColor: theme.primary, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    statCard: { ...appStyles.statCard, backgroundColor: theme.surface, borderColor: theme.border },
    statIcon: { ...appStyles.statIcon, backgroundColor: theme.primarySoft },

    // Rows and tiles
    listRow: { ...appStyles.listRow, backgroundColor: theme.surface, borderColor: theme.border },
    listRowHover: {
      borderColor: theme.primary,
      backgroundColor: theme.surfaceElevated,
      transform: [{ translateY: -2 }],
      shadowColor: theme.primary,
      shadowOpacity: 0.16,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    listRowAccent: { ...appStyles.listRowAccent, backgroundColor: theme.primary },
    tableTile: { ...appStyles.tableTile, backgroundColor: theme.surface, borderColor: theme.border },
    tableTileSelected: { borderColor: theme.primary, borderWidth: 2, backgroundColor: theme.primarySoft },
    tableTileBusy: { backgroundColor: theme.surfaceAlt, opacity: 0.7 },
    statusAvailable: { ...appStyles.statusPill, backgroundColor: theme.badgeSuccessBg },
    statusAvailableText: { ...appStyles.badgeText, color: theme.badgeSuccessText },
    statusBusy: { ...appStyles.statusPill, backgroundColor: theme.badgeWarnBg },
    statusBusyText: { ...appStyles.badgeText, color: theme.badgeWarnText },
    dotAvailable: { ...appStyles.statusDot, backgroundColor: theme.success },
    dotBusy: { ...appStyles.statusDot, backgroundColor: theme.warning },
    selectLink: { ...appStyles.selectLink, color: theme.primary },

    // Menu item & stepper
    menuItem: { ...appStyles.menuItem, backgroundColor: theme.surface, borderColor: theme.border },
    qtyStepper: { ...appStyles.qtyStepper, backgroundColor: theme.surfaceAlt, borderColor: theme.border },
    qtyBtn: { ...appStyles.qtyBtn, backgroundColor: theme.surface },
    qtyBtnPlus: { ...appStyles.qtyBtn, backgroundColor: theme.primary },
    qtyValue: { ...appStyles.qtyValue, color: theme.text },

    // Receipt (always white paper, even in dark mode, so it prints correctly)
    receipt: { ...appStyles.receipt, backgroundColor: '#FFFFFF' },
    receiptText: { color: '#1F2633' },
    receiptDivider: { ...appStyles.receiptDivider, borderTopColor: '#9AA6B8' },
    receiptLine: appStyles.receiptLine,

    // Timeline
    timelineRow: appStyles.timelineRow,
    timelineDot: { ...appStyles.timelineDot, backgroundColor: theme.primary, borderWidth: 3, borderColor: theme.primarySoft },
    timelineLine: { ...appStyles.timelineLine, backgroundColor: theme.border },

    // Inputs
    input: { ...appStyles.input, backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
    inputFocused: {
      borderColor: theme.primary,
      borderWidth: 1.5,
      backgroundColor: theme.surfaceElevated,
      shadowColor: theme.primary,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
    },

    // Buttons
    primaryBtn: {
      ...appStyles.primaryBtn,
      backgroundColor: theme.primary,
      shadowColor: theme.primaryPressed,
      ...webGradient(theme.heroStart, theme.heroEnd, 135),
    },
    primaryBtnHover: { backgroundColor: theme.primaryHover, transform: [{ translateY: -2 }], shadowOpacity: 0.36 },
    primaryBtnText: { ...appStyles.btnText, color: theme.primaryText },
    secondaryBtn: { ...appStyles.secondaryBtn, backgroundColor: theme.secondary },
    secondaryBtnHover: { backgroundColor: theme.secondaryHover },
    secondaryBtnText: { ...appStyles.btnText, color: theme.secondaryText },
    outlineBtn: { ...appStyles.outlineBtn, borderColor: theme.borderStrong, backgroundColor: 'transparent' },
    outlineBtnHover: { backgroundColor: theme.peachSoft, borderColor: theme.primary },
    outlineBtnText: { ...appStyles.btnText, color: theme.text },
    dangerBtn: { ...appStyles.dangerBtn, backgroundColor: theme.dangerBg },
    dangerBtnText: { ...appStyles.btnText, color: theme.danger },
    iconBtn: { ...appStyles.iconBtn, backgroundColor: theme.surface, borderColor: theme.border },

    // Chips and badges
    chip: { ...appStyles.chip, backgroundColor: theme.surface, borderColor: theme.border },
    chipText: { ...appStyles.chipText, color: theme.textSecondary },
    chipActive: { backgroundColor: theme.primary, borderColor: theme.primary, ...glow(theme.primary, 0.22, 8) },
    chipActiveText: { ...appStyles.chipText, color: theme.primaryText },
    badgeSuccess: { ...appStyles.badge, backgroundColor: theme.badgeSuccessBg },
    badgeSuccessText: { ...appStyles.badgeText, color: theme.badgeSuccessText },
    badgeInfo: { ...appStyles.badge, backgroundColor: theme.badgeInfoBg },
    badgeInfoText: { ...appStyles.badgeText, color: theme.badgeInfoText },

    // Sheets, modal, toast, skeleton
    bottomSheet: { ...appStyles.bottomSheet, backgroundColor: theme.glassStrong, borderTopColor: theme.glassBorder },
    sheetHandle: { ...appStyles.sheetHandle, backgroundColor: theme.borderStrong },
    scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: theme.scrim },
    modalCard: { ...appStyles.modalCard, backgroundColor: theme.glassStrong, borderColor: theme.glassBorder, shadowColor: theme.shadow },
    toast: { ...appStyles.toast, backgroundColor: isDark ? theme.surfaceElevated : theme.text },
    toastText: { ...appStyles.btnText, color: isDark ? theme.text : '#FFFFFF' },
    skeleton: { ...appStyles.skeleton, backgroundColor: theme.border },
  });
}

export default appStyles;