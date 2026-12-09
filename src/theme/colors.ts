export interface ColorPalette {
  isDark: boolean;
  background: string;
  backgroundGradient: [string, string, string, string];
  orbPrimary: string;
  orbSecondary: string;
  orbTertiary: string;
  glassSurface: string;
  glassSurfaceStrong: string;
  glassInner: string;
  glassBorder: string;
  glassBorderTop: string;
  glassSheenStart: string;
  glassSheenEnd: string;
  glassTabBar: string;
  glassTabBarBorder: string;
  modalBackdrop: string;
  pillActiveBg: string;
  pillActiveText: string;
  card: string;
  cardBorder: string;
  cardAlt: string;
  text: string;
  textMuted: string;
  textLight: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  accentGold: string;
  accentSage: string;
  accentPurple: string;
  accentCyan: string;
  taskColor: string;
  titheColor: string;
  offeringColor: string;
  expenseColor: string;
  incomeColor: string;
  balanceColor: string;
  success: string;
  warning: string;
  danger: string;
  tabBar: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
  ringBg: string;
  cardShadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export const darkTheme: ColorPalette = {
  isDark: true,
  background: '#080A0F',
  backgroundGradient: ['#C77B35', '#764116', '#1A1109', '#080A0F'],
  orbPrimary: 'rgba(205, 127, 50, 0.55)',
  orbSecondary: 'rgba(148, 82, 24, 0.28)',
  orbTertiary: 'rgba(205, 127, 50, 0.10)',
  glassSurface: 'rgba(255, 255, 255, 0.05)',
  glassSurfaceStrong: 'rgba(17, 19, 26, 0.96)',
  glassInner: 'rgba(255, 255, 255, 0.075)',
  glassBorder: 'rgba(255, 255, 255, 0.13)',
  glassBorderTop: 'rgba(255, 255, 255, 0.22)',
  glassSheenStart: 'rgba(255, 255, 255, 0.07)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.01)',
  glassTabBar: '#101218',
  glassTabBarBorder: 'rgba(255, 255, 255, 0.11)',
  modalBackdrop: 'rgba(4, 6, 10, 0.82)',
  pillActiveBg: '#FFFFFF',
  pillActiveText: '#080A0F',
  card: 'rgba(255, 255, 255, 0.05)',
  cardBorder: 'rgba(255, 255, 255, 0.13)',
  cardAlt: 'rgba(255, 255, 255, 0.075)',
  text: '#F8FAFC',
  textMuted: '#98A1B2',
  textLight: '#D4D9E2',
  primary: '#D4823A',
  primaryLight: '#E39D5B',
  primaryDark: '#9D571D',
  accent: '#D4823A',
  accentGold: '#D4823A',
  accentSage: '#2EA87E',
  accentPurple: '#9F86E0',
  accentCyan: '#5EB6D9',
  taskColor: '#D4823A',
  titheColor: '#D4823A',
  offeringColor: '#D4823A',
  expenseColor: '#F06A7E',
  incomeColor: '#36C690',
  balanceColor: '#F8FAFC',
  success: '#2EA87E',
  warning: '#D4823A',
  danger: '#E25563',
  tabBar: '#101218',
  tabBarBorder: 'rgba(255, 255, 255, 0.11)',
  tabBarActive: '#D4823A',
  tabBarInactive: '#98A1B2',
  ringBg: 'rgba(255, 255, 255, 0.09)',
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 4,
  },
};

export const lightTheme: ColorPalette = {
  isDark: false,
  background: '#F4F3F1',
  backgroundGradient: ['#E5BA90', '#F3DCC5', '#F7F4F0', '#F4F3F1'],
  orbPrimary: 'rgba(205, 127, 50, 0.34)',
  orbSecondary: 'rgba(184, 107, 42, 0.18)',
  orbTertiary: 'rgba(205, 127, 50, 0.08)',
  glassSurface: 'rgba(255, 255, 255, 0.72)',
  glassSurfaceStrong: 'rgba(255, 255, 255, 0.96)',
  glassInner: 'rgba(20, 16, 12, 0.055)',
  glassBorder: 'rgba(28, 22, 16, 0.10)',
  glassBorderTop: 'rgba(255, 255, 255, 0.98)',
  glassSheenStart: 'rgba(255, 255, 255, 0.88)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.45)',
  glassTabBar: 'rgba(255, 255, 255, 0.94)',
  glassTabBarBorder: 'rgba(28, 22, 16, 0.09)',
  modalBackdrop: 'rgba(18, 14, 10, 0.42)',
  pillActiveBg: '#161412',
  pillActiveText: '#FFFFFF',
  card: 'rgba(255, 255, 255, 0.74)',
  cardBorder: 'rgba(28, 22, 16, 0.10)',
  cardAlt: 'rgba(20, 16, 12, 0.055)',
  text: '#161412',
  textMuted: '#6B6560',
  textLight: '#3D3834',
  primary: '#B96620',
  primaryLight: '#D4823A',
  primaryDark: '#8E4B12',
  accent: '#B96620',
  accentGold: '#B96620',
  accentSage: '#1E8A65',
  accentPurple: '#6F55C2',
  accentCyan: '#2D82A8',
  taskColor: '#B96620',
  titheColor: '#B96620',
  offeringColor: '#B96620',
  expenseColor: '#C93A52',
  incomeColor: '#1B8F61',
  balanceColor: '#161412',
  success: '#1E8A65',
  warning: '#B96620',
  danger: '#C93A52',
  tabBar: 'rgba(255, 255, 255, 0.94)',
  tabBarBorder: 'rgba(28, 22, 16, 0.09)',
  tabBarActive: '#B96620',
  tabBarInactive: '#6B6560',
  ringBg: 'rgba(20, 16, 12, 0.09)',
  cardShadow: {
    shadowColor: '#1C140C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
};
