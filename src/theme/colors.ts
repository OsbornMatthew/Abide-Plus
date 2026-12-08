export interface ColorPalette {
  isDark: boolean;
  background: string;
  backgroundGradient: [string, string, string];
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
  background: '#050814',
  backgroundGradient: ['#050814', '#0B1228', '#090D1F'],
  orbPrimary: 'rgba(245, 158, 11, 0.16)',
  orbSecondary: 'rgba(139, 92, 246, 0.17)',
  orbTertiary: 'rgba(6, 182, 212, 0.13)',
  glassSurface: 'rgba(15, 23, 42, 0.56)',
  glassSurfaceStrong: 'rgba(18, 28, 52, 0.80)',
  glassInner: 'rgba(255, 255, 255, 0.055)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassBorderTop: 'rgba(255, 255, 255, 0.24)',
  glassSheenStart: 'rgba(255, 255, 255, 0.09)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.015)',
  glassTabBar: 'rgba(11, 17, 34, 0.88)',
  glassTabBarBorder: 'rgba(255, 255, 255, 0.15)',
  modalBackdrop: 'rgba(2, 6, 18, 0.76)',
  card: 'rgba(15, 23, 42, 0.62)',
  cardBorder: 'rgba(255, 255, 255, 0.14)',
  cardAlt: 'rgba(255, 255, 255, 0.06)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textLight: '#CBD5E1',
  primary: '#F59E0B',
  primaryLight: '#FCD34D',
  primaryDark: '#D97706',
  accent: '#F59E0B',
  accentGold: '#FFB800',
  accentSage: '#10B981',
  accentPurple: '#8B5CF6',
  accentCyan: '#06B6D4',
  taskColor: '#38BDF8',
  titheColor: '#A78BFA',
  offeringColor: '#F59E0B',
  expenseColor: '#FF3366',
  incomeColor: '#00E676',
  balanceColor: '#38BDF8',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  tabBar: 'rgba(11, 17, 34, 0.88)',
  tabBarBorder: 'rgba(255, 255, 255, 0.14)',
  tabBarActive: '#F59E0B',
  tabBarInactive: '#64748B',
  ringBg: 'rgba(255, 255, 255, 0.09)',
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const lightTheme: ColorPalette = {
  isDark: false,
  background: '#EEF4FF',
  backgroundGradient: ['#EEF4FF', '#F7F8FC', '#FEF6EC'],
  orbPrimary: 'rgba(245, 158, 11, 0.18)',
  orbSecondary: 'rgba(139, 92, 246, 0.13)',
  orbTertiary: 'rgba(14, 165, 233, 0.14)',
  glassSurface: 'rgba(255, 255, 255, 0.68)',
  glassSurfaceStrong: 'rgba(255, 255, 255, 0.88)',
  glassInner: 'rgba(15, 23, 42, 0.045)',
  glassBorder: 'rgba(255, 255, 255, 0.90)',
  glassBorderTop: 'rgba(255, 255, 255, 0.98)',
  glassSheenStart: 'rgba(255, 255, 255, 0.90)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.45)',
  glassTabBar: 'rgba(255, 255, 255, 0.88)',
  glassTabBarBorder: 'rgba(203, 213, 225, 0.85)',
  modalBackdrop: 'rgba(15, 23, 42, 0.38)',
  card: 'rgba(255, 255, 255, 0.72)',
  cardBorder: 'rgba(203, 213, 225, 0.78)',
  cardAlt: 'rgba(241, 245, 249, 0.78)',
  text: '#0F172A',
  textMuted: '#64748B',
  textLight: '#334155',
  primary: '#D97706',
  primaryLight: '#F59E0B',
  primaryDark: '#B45309',
  accent: '#D97706',
  accentGold: '#D97706',
  accentSage: '#059669',
  accentPurple: '#7C3AED',
  accentCyan: '#0284C7',
  taskColor: '#0284C7',
  titheColor: '#7C3AED',
  offeringColor: '#D97706',
  expenseColor: '#E11D48',
  incomeColor: '#16A34A',
  balanceColor: '#0284C7',
  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
  tabBar: 'rgba(255, 255, 255, 0.88)',
  tabBarBorder: 'rgba(203, 213, 225, 0.85)',
  tabBarActive: '#D97706',
  tabBarInactive: '#64748B',
  ringBg: 'rgba(15, 23, 42, 0.08)',
  cardShadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
};
