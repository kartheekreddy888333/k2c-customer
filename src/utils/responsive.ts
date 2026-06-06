import { Dimensions, useWindowDimensions } from 'react-native';

// Get initial dimensions
const getScreenDimensions = () => {
  const { width, height } = Dimensions.get('window');
  return {
    width,
    height,
    isSmallPhone: width < 375,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isLargeTablet: width >= 1024 && width < 1366,
    isPC: width >= 1366,
  };
};

export const getResponsiveValue = (mobile: number, tablet: number, pc: number, width: number): number => {
  if (width >= 1366) return pc;
  if (width >= 1024 && width < 1366) return tablet + (pc - tablet) * 0.6;
  if (width >= 768 && width < 1024) return tablet;
  return mobile;
};

export const getResponsiveSize = (mobile: number, tablet: number, pc: number, width: number) => ({
  width: getResponsiveValue(mobile, tablet, pc, width),
});

// Hook for responsive dimensions
export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const screenSize = {
    width,
    height,
    isSmallPhone: width < 375,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isLargeTablet: width >= 1024 && width < 1366,
    isPC: width >= 1366,
  };

  const responsive = {
    // Padding values
    paddingSmall: getResponsiveValue(12, 16, 20, width),
    paddingDefault: getResponsiveValue(16, 20, 24, width),
    paddingLarge: getResponsiveValue(20, 28, 32, width),

    // Font sizes - Enhanced for better readability
    fontHeading: getResponsiveValue(32, 36, 44, width),
    fontTitle: getResponsiveValue(26, 30, 36, width),
    fontSubtitle: getResponsiveValue(15, 16, 17, width),
    fontLabel: getResponsiveValue(14, 15, 16, width),
    fontBody: getResponsiveValue(15, 16, 17, width),

    // Component sizes
    logoSize: getResponsiveValue(80, 100, 120, width),
    heroCardSize: getResponsiveValue(100, 120, 140, width),
    inputHeight: getResponsiveValue(48, 50, 52, width),
    buttonHeight: getResponsiveValue(48, 50, 56, width),

    // Max width for tablets/PC
    formMaxWidth: screenSize.isTablet || screenSize.isLargeTablet || screenSize.isPC 
      ? Math.min(600, width * 0.8)
      : width,
  };

  return { screenSize, responsive };
};

// Static export for initial load
export const screenSize = getScreenDimensions();
export const responsive = {
  paddingSmall: getResponsiveValue(12, 16, 20, screenSize.width),
  paddingDefault: getResponsiveValue(16, 20, 24, screenSize.width),
  paddingLarge: getResponsiveValue(20, 28, 32, screenSize.width),
  fontHeading: getResponsiveValue(32, 36, 44, screenSize.width),
  fontTitle: getResponsiveValue(26, 30, 36, screenSize.width),
  fontSubtitle: getResponsiveValue(15, 16, 17, screenSize.width),
  fontLabel: getResponsiveValue(14, 15, 16, screenSize.width),
  fontBody: getResponsiveValue(15, 16, 17, screenSize.width),
  logoSize: getResponsiveValue(80, 100, 120, screenSize.width),
  heroCardSize: getResponsiveValue(100, 120, 140, screenSize.width),
  inputHeight: getResponsiveValue(48, 50, 52, screenSize.width),
  buttonHeight: getResponsiveValue(48, 50, 56, screenSize.width),
  formMaxWidth: Math.min(600, screenSize.width * 0.8),
};
