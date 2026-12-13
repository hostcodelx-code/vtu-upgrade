export const Colors = {
  primary: '#0B5FA5',
  primaryDark: '#084A80',
  primaryLight: '#DBEAF8',
  accent: '#0E9F6E',
  accentLight: '#D9F2E8',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  textPrimary: '#101828',
  textSecondary: '#5B6B7C',
  textMuted: '#98A2B0',
  textInverse: '#FFFFFF',
  border: '#E4E9F0',
  borderLight: '#F0F3F7',
  error: '#E5484D',
  errorLight: '#FEEBEC',
  warning: '#DC6803',
  warningLight: '#FFF3DC',
  success: '#0E9F6E',
  successLight: '#E4F5EE',
  info: '#0B5FA5',
  infoLight: '#DBEAF8',
  mtn: '#F7B500',
  airtel: '#E4002B',
  glo: '#00A651',
  mobile9: '#00713C',
  overlay: 'rgba(16, 24, 40, 0.55)',
  shadow: '#101828',
  tabActive: '#0B5FA5',
  tabInactive: '#98A2B0',
  tabBackground: '#FFFFFF',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

export const FontWeight = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

export const BorderRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

export const Shadow = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
} as const;
