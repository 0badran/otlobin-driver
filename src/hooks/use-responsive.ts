import { useWindowDimensions } from 'react-native';

import { layout } from '@/theme/tokens';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  pagePadding: number;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;
  const isDesktop = width >= layout.desktopBreakpoint;
  const isTablet = !isMobile && !isDesktop;

  return {
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    pagePadding: isMobile ? 16 : 24,
  };
}
