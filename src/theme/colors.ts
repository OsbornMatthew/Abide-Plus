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
  background: '#080B11',
  backgroundGradient: ['#16110A', '#090C12', '#07090E'],
  orbPrimary: 'rgba(245, 166, 35, 0.42)',
  orbSecondary: 'rgba(180, 105, 14, 0.22)',
  orbTertiary: 'rgba(245, 166, 35, 0.08)',
  glassSurface: 'rgba(255, 255, 255, 0.048)',
  glassSurfaceStrong: 'rgba(18, 21, 29, 0.94)',
  glassInner: 'rgba(255, 255, 255, 0.075)',
  glassBorder: 'rgba(255, 255, 255, 0.13)',
  glassBorderTop: 'rgba(255, 255, 255, 0.22)',
  glassSheenStart: 'rgba(255, 255, 255, 0.07)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.01)',
  glassTabBar: 'rgba(18, 21, 28, 0.90)',
  glassTabBarBorder: 'rgba(255, 255, 255, 0.13)',
  modalBackdrop: 'rgba(4, 6, 12, 0.80)',
  pillActiveBg: '#FFFFFF',
  pillActiveText: '#090C12',
  card: 'rgba(255, 255, 255, 0.048)',
  cardBorder: 'rgba(255, 255, 255, 0.13)',
  cardAlt: 'rgba(255, 255, 255, 0.075)',
  text: '#F8FAFC',
  textMuted: '#9BA3B4',
  textLight: '#D1D5DB',
  primary: '#F5A623',
  primaryLight: '#FBBF24',
  primaryDark: '#D97706',
  accent: '#F5A623',
  accentGold: '#F5A623',
  accentSage: '#10B981',
  accentPurple: '#A78BFA',
  accentCyan: '#38BDF8',
  taskColor: '#F5A623',
  titheColor: '#F5A623',
  offeringColor: '#F5A623',
  expenseColor: '#FB7185',
  incomeColor: '#34D399',
  balanceColor: '#F8FAFC',
  success: '#10B981',
  warning: '#F5A623',
  danger: '#EF4444',
  tabBar: 'rgba(18, 21, 28, 0.90)',
  tabBarBorder: 'rgba(255, 255, 255, 0.13)',
  tabBarActive: '#F5A623',
  tabBarInactive: '#D1D5DB',
  ringBg: 'rgba(255, 255, 255, 0.09)',
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 5,
  },
};

export const lightTheme: ColorPalette = {
  isDark: false,
  background: '#F5F6FA',
  backgroundGradient: ['#FDF2E2', '#F7F8FC', '#F2F4F8'],
  orbPrimary: 'rgba(245, 158, 11, 0.28)',
  orbSecondary: 'rgba(251, 191, 36, 0.16)',
  orbTertiary: 'rgba(217, 119, 6, 0.08)',
  glassSurface: 'rgba(255, 255, 255, 0.72)',
  glassSurfaceStrong: 'rgba(255, 255, 255, 0.94)',
  glassInner: 'rgba(15, 23, 42, 0.055)',
  glassBorder: 'rgba(15, 23, 42, 0.10)',
  glassBorderTop: 'rgba(255, 255, 255, 0.98)',
  glassSheenStart: 'rgba(255, 255, 255, 0.88)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.45)',
  glassTabBar: 'rgba(255, 255, 255, 0.90)',
  glassTabBarBorder: 'rgba(15, 23, 42, 0.10)',
  modalBackdrop: 'rgba(15, 23, 42, 0.40)',
  pillActiveBg: '#0F172A',
  pillActiveText: '#FFFFFF',
  card: 'rgba(255, 255, 255, 0.76)',
  cardBorder: 'rgba(15, 23, 42, 0.10)',
  cardAlt: 'rgba(15, 23, 42, 0.055)',
  text: '#0F172A',
  textMuted: '#64748B',
  textLight: '#334155',
  primary: '#EA8C00',
  primaryLight: '#F5A623',
  primaryDark: '#C26D00',
  accent: '#EA8C00',
  accentGold: '#EA8C00',
  accentSage: '#059669',
  accentPurple: '#7C3AED',
  accentCyan: '#0284C7',
  taskColor: '#EA8C00',
  titheColor: '#EA8C00',
  offeringColor: '#EA8C00',
  expenseColor: '#E11D48',
  incomeColor: '#16A34A',
  balanceColor: '#0F172A',
  success: '#059669',
  warning: '#EA8C00',
  danger: '#DC2626',
  tabBar: 'rgba(255, 255, 255, 0.90)',
  tabBarBorder: 'rgba(15, 23, 42, 0.10)',
  tabBarActive: '#EA8C00',
  tabBarInactive: '#475569',
  ringBg: 'rgba(15, 23, 42, 0.08)',
  cardShadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
};
