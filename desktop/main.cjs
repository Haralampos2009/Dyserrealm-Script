const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

// Keep only one running copy of Dyserrealm Script.
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const existingWindow = BrowserWindow.getAllWindows()[0];
    if (existingWindow) {
      if (existingWindow.isMinimized()) existingWindow.restore();
      existingWindow.show();
      existingWindow.focus();
    }
  });
}

const SITE_URL = "https://haralampos2009.github.io/Dyserrealm-Script/";
const SITE_ORIGIN = new URL(SITE_URL).origin;

function isTrustedSite(url) {
  try {
    return new URL(url).origin === SITE_ORIGIN;
  } catch {
    return false;
  }
}

function createWindow() {
  const window = new BrowserWindow({
    icon: path.join(__dirname, "..", "assets", "dyserrealm.ico"),
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#09070f",
    title: "Dyserrealm Script",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.once("ready-to-show", () => window.show());

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isTrustedSite(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (!isTrustedSite(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  window.loadURL(SITE_URL);
}

app.whenReady().then(() => {
  if (!gotSingleInstanceLock) return;
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
