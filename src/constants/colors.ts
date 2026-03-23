export const COLORS = {
  primary: '#FF033E',
  primaryLight: '#FF66B5',
  background: '#0A0A0A',
  surface: '#1A1A1A',
  success: '#00E676',
  danger: '#B71C1C',
  warning: '#FF6E40',
  text: {
    primary: '#FFFFFF',
    secondary: '#CCCCCC',
  },
  gradients: {
    primary: ['#FF033E', '#FF66B5'] as const,
    success: ['#00E676', '#69F0AE'] as const,
    danger: ['#B71C1C', '#FF033E'] as const,
  },
  glow: {
    shadowColor: '#FF033E',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
};
