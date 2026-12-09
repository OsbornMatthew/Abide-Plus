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
  backgroundGradient: ['#D8863B', '#854A18', '#1F140A', '#080A0F'],
  orbPrimary: 'rgba(230, 142, 64, 0.58)',
  orbSecondary: 'rgba(168, 94, 30, 0.30)',
  orbTertiary: 'rgba(230, 142, 64, 0.12)',
  glassSurface: 'rgba(22, 24, 32, 0.74)',
  glassSurfaceStrong: 'rgba(19, 22, 30, 0.96)',
  glassInner: 'rgba(255, 255, 255, 0.09)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  glassBorderTop: 'rgba(255, 255, 255, 0.22)',
  glassSheenStart: 'rgba(255, 255, 255, 0.0)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.0)',
  glassTabBar: 'rgba(9, 10, 14, 0.94)',
  glassTabBarBorder: 'transparent',
  modalBackdrop: 'rgba(4, 6, 10, 0.82)',
  pillActiveBg: '#FFFFFF',
  pillActiveText: '#080A0F',
  card: 'rgba(22, 24, 32, 0.74)',
  cardBorder: 'rgba(255, 255, 255, 0.16)',
  cardAlt: 'rgba(255, 255, 255, 0.09)',
  text: '#FFFFFF',
  textMuted: '#C2C9D6',
  textLight: '#E5E9F0',
  primary: '#E68E40',
  primaryLight: '#F0A663',
  primaryDark: '#B56422',
  accent: '#E68E40',
  accentGold: '#E68E40',
  accentSage: '#34C18F',
  accentPurple: '#AD96EB',
  accentCyan: '#6CC4E6',
  taskColor: '#E68E40',
  titheColor: '#E68E40',
  offeringColor: '#E68E40',
  expenseColor: '#F57A8D',
  incomeColor: '#45D99F',
  balanceColor: '#FFFFFF',
  success: '#34C18F',
  warning: '#E68E40',
  danger: '#EC6371',
  tabBar: 'rgba(9, 10, 14, 0.94)',
  tabBarBorder: 'transparent',
  tabBarActive: '#E68E40',
  tabBarInactive: '#C2C9D6',
  ringBg: 'rgba(255, 255, 255, 0.12)',
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
};

export const lightTheme: ColorPalette = {
  isDark: false,
  background: '#F4F3F1',
  backgroundGradient: ['#ECC39A', '#F6E2CE', '#F8F5F1', '#F4F3F1'],
  orbPrimary: 'rgba(230, 142, 64, 0.36)',
  orbSecondary: 'rgba(201, 110, 32, 0.20)',
  orbTertiary: 'rgba(230, 142, 64, 0.10)',
  glassSurface: 'rgba(255, 255, 255, 0.76)',
  glassSurfaceStrong: 'rgba(255, 255, 255, 0.96)',
  glassInner: 'rgba(20, 16, 12, 0.06)',
  glassBorder: 'rgba(28, 22, 16, 0.12)',
  glassBorderTop: 'rgba(255, 255, 255, 0.98)',
  glassSheenStart: 'rgba(255, 255, 255, 0.88)',
  glassSheenEnd: 'rgba(255, 255, 255, 0.45)',
  glassTabBar: 'rgba(255, 255, 255, 0.94)',
  glassTabBarBorder: 'transparent',
  modalBackdrop: 'rgba(18, 14, 10, 0.42)',
  pillActiveBg: '#161412',
  pillActiveText: '#FFFFFF',
  card: 'rgba(255, 255, 255, 0.76)',
  cardBorder: 'rgba(28, 22, 16, 0.12)',
  cardAlt: 'rgba(20, 16, 12, 0.06)',
  text: '#161412',
  textMuted: '#4F4944',
  textLight: '#2E2925',
  primary: '#C96E20',
  primaryLight: '#E68E40',
  primaryDark: '#9A5114',
  accent: '#C96E20',
  accentGold: '#C96E20',
  accentSage: '#1E8A65',
  accentPurple: '#6F55C2',
  accentCyan: '#2D82A8',
  taskColor: '#C96E20',
  titheColor: '#C96E20',
  offeringColor: '#C96E20',
  expenseColor: '#C93A52',
  incomeColor: '#1B8F61',
  balanceColor: '#161412',
  success: '#1E8A65',
  warning: '#C96E20',
  danger: '#C93A52',
  tabBar: 'rgba(255, 255, 255, 0.94)',
  tabBarBorder: 'transparent',
  tabBarActive: '#C96E20',
  tabBarInactive: '#4F4944',
  ringBg: 'rgba(20, 16, 12, 0.09)',
  cardShadow: {
    shadowColor: '#1C140C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 0,
  },
};
