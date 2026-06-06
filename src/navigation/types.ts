import { Mango } from '../types/models';

export type RootStackParamList = {
  Splash: undefined;
  MangoFest: undefined;
  Login: undefined;
  Register: undefined;
  CustomerTabs: undefined;
  MangoDetails: { mango: Mango };
  Checkout: undefined;
  AddressConfirmation: undefined;
  PaymentMethod: { address: string };
  Notifications: undefined;
  AdminDashboard: undefined;
};

export type CustomerTabParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Profile: undefined;
};
