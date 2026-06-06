# Poppins Font Setup Instructions

Your K2C Expo app has been configured to use **Poppins** font throughout the entire application for a modern and consistent look.

## Setting up Poppins Fonts

### Step 1: Download Poppins Font Files

1. Visit **Google Fonts**: https://fonts.google.com/download?family=Poppins
2. Download the Poppins font family with all weights:
   - Poppins-Light.ttf
   - Poppins-Regular.ttf
   - Poppins-Medium.ttf
   - Poppins-SemiBold.ttf
   - Poppins-Bold.ttf
   - Poppins-ExtraBold.ttf

### Step 2: Add Fonts to Project

1. Create a folder: `assets/fonts/`
2. Copy all downloaded `.ttf` font files to the `assets/fonts/` directory

Your directory structure should look like:
```
k2c-expo/
├── assets/
│   └── fonts/
│       ├── Poppins-Light.ttf
│       ├── Poppins-Regular.ttf
│       ├── Poppins-Medium.ttf
│       ├── Poppins-SemiBold.ttf
│       ├── Poppins-Bold.ttf
│       └── Poppins-ExtraBold.ttf
```

### Step 3: Run Your App

The fonts will be automatically loaded when the app starts. You'll see a loading spinner while fonts are being loaded.

```bash
npm start
# or
expo start
```

## Font Mapping Reference

The app uses the following Poppins weights for different text styles:

| Font Weight | Poppins Variant | Usage |
|---|---|---|
| Light (300) | Poppins-Light | Subtle, secondary text |
| Regular (400) | Poppins-Regular | Body text |
| Medium (500) | Poppins-Medium | Medium emphasis text |
| SemiBold (600) | Poppins-SemiBold | Secondary headings, labels |
| Bold (700) | Poppins-Bold | Headings, important text |
| ExtraBold (800-900) | Poppins-ExtraBold | Main titles, strong emphasis |

## Troubleshooting

### Fonts Not Loading?

1. Ensure all font files are in `assets/fonts/` directory
2. File names must match exactly (case-sensitive)
3. Clear app cache:
   ```bash
   npm start -- --reset-cache
   ```

### Some Text Still Showing Default Font?

The app includes a fallback mechanism. If a specific font weight is missing, it will fall back to the system font. Ensure all 6 font files are present in the fonts directory.

### Need Alternative Fonts?

If you want to use a different font instead of Poppins:

1. Edit `App.tsx` - Update the font file names and paths
2. Edit `src/screens/*` - Replace `fontFamily: 'Poppins-*'` with your desired font family name

## Font Files Direct Download Links

If you prefer direct downloads:

- [Poppins from Google Fonts](https://fonts.google.com/download?family=Poppins)
- [Poppins from Font Awesome](https://fontawesome.com/download)
- [Poppins from DaFont](https://www.dafont.com/)

---

**Note**: Poppins is an open-source font licensed under the OFL (Open Font License), so it's free to use in any project!
