# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is an Electron application built with TypeScript, Vite, and Tailwind CSS v4. It uses Electron Forge for build tooling and packaging, with separate Vite configurations for main, preload, and renderer processes.

## Common Development Commands

```bash
# Start development server
pnpm start

# Build and package application
pnpm run package

# Create distributable packages
pnpm run make

# Run ESLint
pnpm run lint
```

## Architecture

### Electron Architecture
- **Main Process**: `src/main.ts` - Manages application lifecycle and creates renderer processes
- **Renderer Process**: `src/renderer.ts` - Handles UI rendering, currently minimal
- **Preload Script**: `src/preload.ts` - Currently empty, used for secure context bridging

### Build Configuration
- `forge.config.ts` - Electron Forge configuration with platform-specific makers
- `vite.main.config.ts` - Vite config for main process (no TailwindCSS)
- `vite.preload.config.ts` - Vite config for preload script (no TailwindCSS)
- `vite.renderer.config.ts` - Vite config for renderer process (includes TailwindCSS)

### UI Framework
- Uses shadcn/ui components with Tailwind CSS v4
- Components are in `src/components/ui/` following shadcn conventions
- Path alias `~` maps to `./src` directory
- Tailwind config in `components.json` with "new-york" style

### Key Files
- `components.json` - shadcn/ui configuration
- `src/lib/utils.ts` - Utility functions including `cn()` for class merging
- Tailwind styles: `src/index.css` and `src/global.css`

## Important Notes

- Project is configured as ESM (`"type": "module"` in package.json)
- TailwindCSS v4 is ESM-only and should only be imported in the renderer Vite config, not main or preload
- All Vite configs build as ES modules (`format: 'es'`)
- Uses pnpm as package manager
- Path aliases use `~` for src directory access
- DevTools are opened by default in development
- TypeScript configured for ESNext modules with proper ESM support
