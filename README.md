# K2C Expo App

This is a React Native Expo version of the K2C Flutter app.

## Included feature parity

- Splash, Login, Register flow
- Role-based navigation: customer and admin
- Customer tabs: Home, Cart, Orders, Profile
- Mango listing, search, details, add-to-cart
- Checkout and order placement
- Notifications center with unread handling
- Admin dashboard sections: overview, inventory CRUD, order status updates
- In-memory mock data and app state (same style as Flutter services/providers)

## Run locally

```bash
npm install
npm start
```

Use Expo Go or emulator from the Metro prompt.

## Quick test users

- Customer: any email without `admin`
- Admin: any email containing `admin` (for example `admin@k2c.com`)
