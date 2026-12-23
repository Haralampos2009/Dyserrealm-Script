# Dyserrealm Script — Windows desktop app

This Electron shell opens the live Dyserrealm Script website in a standalone Windows window.

## Requirements

- Windows 10 or Windows 11, 64-bit
- Node.js LTS (includes npm)
- Internet connection

## Run locally

Open PowerShell in the repository folder and run:

```powershell
npm install
npm install --save-dev electron electron-builder
npm start
```

## Build the Windows installer

```powershell
npm run build:win
```

The installer will be created in the `release` folder.

## Notes

- The app uses the live website at https://haralampos2009.github.io/Dyserrealm-Script/
- Website updates appear in the app after the page is reloaded.
- The Electron desktop shell itself must be rebuilt to change its window behavior or packaging.
- Supabase authentication and data continue to use the existing website configuration.
- Node.js integration is disabled in the website renderer, and context isolation is enabled.
