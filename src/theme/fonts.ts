import * as Font from 'expo-font';

export const loadFonts = async () => {
  try {
    await Font.loadAsync({
      'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
      'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
      'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
      'Poppins-ExtraBold': require('../../assets/fonts/Poppins-ExtraBold.ttf'),
      'Poppins-Light': require('../../assets/fonts/Poppins-Light.ttf'),
      'Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
    });
  } catch (error) {
    console.error('Error loading fonts:', error);
  }
};

export const fonts = {
  poppinsLight: {
    fontFamily: 'Poppins-Light',
  },
  poppinsRegular: {
    fontFamily: 'Poppins-Regular',
  },
  poppinsMedium: {
    fontFamily: 'Poppins-Medium',
  },
  poppinsSemiBold: {
    fontFamily: 'Poppins-SemiBold',
  },
  poppinsBold: {
    fontFamily: 'Poppins-Bold',
  },
  poppinsExtraBold: {
    fontFamily: 'Poppins-ExtraBold',
  },
} as const;
