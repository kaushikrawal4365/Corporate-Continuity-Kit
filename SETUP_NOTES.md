# Setup Notes

## Tailwind CSS Configuration

This project uses **Tailwind CSS v3** (not v4) for styling due to compatibility reasons.

### Why Tailwind v3?

During initial development, we encountered PostCSS configuration issues with Tailwind CSS v4:

1. **v4 Breaking Changes**: Tailwind v4 moved the PostCSS plugin to a separate package (`@tailwindcss/postcss`)
2. **ES Module Conflicts**: The new plugin had compatibility issues with Vite's ES module setup
3. **Custom Utility Classes**: v4's stricter parsing caused issues with custom utility classes like `border-border`

### Solution

We downgraded to **Tailwind CSS v3.x** which provides:
- ✅ Stable PostCSS integration
- ✅ Full compatibility with Vite
- ✅ Support for custom theme extensions
- ✅ No breaking changes with existing configuration

### If You Want to Upgrade to v4

If you wish to migrate to Tailwind v4 in the future:

1. Install the new PostCSS plugin:
```bash
npm install -D @tailwindcss/postcss
```

2. Update `postcss.config.js`:
```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
```

3. Review and update custom utilities in `tailwind.config.js` to match v4's new syntax
4. Test thoroughly as v4 has breaking changes

## Current Configuration

**Working Setup:**
- Tailwind CSS: v3.x
- PostCSS: Standard configuration
- Vite: v7.x
- Node: v22.11.0 (works despite engine warnings)

## Development Server

```bash
npm run dev
```

The app will run at `http://localhost:5173/`

## Known Warnings

You may see Node.js engine warnings from Vite - these are safe to ignore. The app works correctly with Node v22.11.0 despite Vite preferring v22.12+.
