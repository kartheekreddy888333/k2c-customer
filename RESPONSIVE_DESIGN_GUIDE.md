# Responsive Design Guide - K2C Mango Fest

Your app now uses a **flex-based responsive design** that works seamlessly across all screen sizes (mobile, tablet, web).

## Key Principles Applied

### 1. **Percentage-Based Sizing**
Instead of fixed pixel values, use percentages and `aspectRatio`:

```typescript
// ✅ GOOD - Responsive
styles.bgCircle1: {
  width: '40%',
  aspectRatio: 1,
  borderRadius: 999,
}

// ❌ OLD - Fixed
styles.bgCircle1: {
  width: 300,
  height: 300,
  borderRadius: 150,
}
```

### 2. **useWindowDimensions Hook**
Use the hook to get current screen size:

```typescript
import { useWindowDimensions } from 'react-native';

export function MyScreen() {
  const dimensions = useWindowDimensions();
  const isLargeScreen = dimensions.width > 600;
  
  return (
    <View style={{ 
      fontSize: isLargeScreen ? 24 : 18 
    }}>
      Content
    </View>
  );
}
```

### 3. **Responsive Value Helper**
Use the `useResponsive` hook for consistent sizing:

```typescript
import { useResponsive } from '../utils/responsive';

export function MyScreen() {
  const { screenSize, responsive } = useResponsive();
  
  return (
    <View style={{ 
      padding: responsive.paddingDefault,
      fontSize: responsive.fontBody,
      height: responsive.buttonHeight,
    }}>
      Content
    </View>
  );
}
```

### 4. **Flex-Based Layouts**
Use `flex` and `flexDirection` instead of fixed widths:

```typescript
styles.container: {
  flex: 1,  // Takes full available space
  flexDirection: 'row',
  gap: 16,
}

styles.card: {
  flex: 1,  // Equal width cards
  // Will automatically adjust based on container
}
```

### 5. **Platform-Specific Styles**
Use `Platform.OS` for web/app differences:

```typescript
import { Platform } from 'react-native';

styles.title: {
  fontSize: Platform.OS === 'web' ? 56 : 48,
  fontFamily: 'Poppins-ExtraBold',
}
```

## Updated MangoFestScreen - Example

The new MangoFestScreen demonstrates all responsive principles:

```typescript
// 1. Responsive container with flex
contentContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: '5%',    // Percentage padding
  paddingVertical: '10%',
}

// 2. Percentage-based sizing
mainTitle: {
  fontSize: Platform.OS === 'web' ? 56 : 48,
  fontFamily: 'Poppins-ExtraBold',
  color: '#FF6B35',
  textAlign: 'center',
}

// 3. AspectRatio for dynamic sizing
mango: {
  width: '12%',
  aspectRatio: 1,           // Always square
  borderRadius: 999,
  minWidth: 50,             // Minimum size for small screens
  minHeight: 50,
}
```

## Screen Size Breakpoints

```
isSmallPhone: width < 375px     (iPhone SE)
isMobile: width < 768px         (Phones)
isTablet: 768px ≤ width < 1024px
isLargeTablet: 1024px ≤ width < 1366px
isPC: width ≥ 1366px
```

## Responsive Value Map

The `useResponsive()` hook provides:

```typescript
responsive.paddingSmall      // 12px (phone) → 20px (web)
responsive.paddingDefault    // 16px (phone) → 24px (web)
responsive.paddingLarge      // 20px (phone) → 32px (web)

responsive.fontHeading       // 32px (phone) → 44px (web)
responsive.fontTitle         // 26px (phone) → 36px (web)
responsive.fontSubtitle      // 15px (phone) → 17px (web)
responsive.fontBody          // 15px (phone) → 17px (web)

responsive.buttonHeight      // 48px (phone) → 56px (web)
responsive.inputHeight       // 48px (phone) → 52px (web)
responsive.logoSize          // 80px (phone) → 120px (web)

responsive.formMaxWidth      // Auto-adjusted for tablet/PC
```

## How to Update Other Screens

### Step 1: Add responsive hook
```typescript
import { useWindowDimensions } from 'react-native';
import { useResponsive } from '../utils/responsive';

export function MyScreen() {
  const dimensions = useWindowDimensions();
  const { screenSize, responsive } = useResponsive();
  const isLargeScreen = dimensions.width > 600;
  
  // Use in JSX and styles
}
```

### Step 2: Replace fixed values with responsive
```typescript
// Before
fontSize: 28,
paddingHorizontal: 20,
width: 300,

// After
fontSize: responsive.fontTitle,
paddingHorizontal: responsive.paddingDefault,
maxWidth: '90%',
```

### Step 3: Use aspectRatio for dynamic sizing
```typescript
// Before
width: 100,
height: 100,

// After
width: '20%',
aspectRatio: 1,
minWidth: 80,
minHeight: 80,
```

### Step 4: Conditional rendering for large screens
```typescript
// Show 2 items per row on mobile, 3 on tablet/web
numColumns={screenSize.isTablet || screenSize.isPC ? 3 : 2}
```

## Files Already Using Responsive Design

✅ **MangoFestScreen.tsx** - Fully responsive
✅ **App.tsx** - Font loading responsive
✅ Responsive utility at `src/utils/responsive.ts`

## Next Steps

Apply this pattern to remaining screens:
1. LoginScreen
2. CartScreen
3. CheckoutScreen
4. PaymentMethodScreen
5. AdminDashboardScreen
6. All others...

## Testing Responsive Design

1. **Desktop Web**: Run in web browser, resize window
2. **Mobile**: Test on different phone sizes
3. **Tablet**: Test on tablet-sized screens

Use the React Native debugger to verify responsive values at different sizes.

---

**Remember**: Use percentages, `aspectRatio`, and the `useResponsive()` hook for all size calculations. This ensures your app looks great on any screen size! 🥭
