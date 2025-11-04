// main.js
const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
    const win = new BrowserWindow({
        width: 1024,
        height: 768,
        icon: path.join(__dirname, "fruit.png"),  // your icon file
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    // In dev, load from your React server; else load the built files
    const startUrl = process.env.ELECTRON_START_URL ||
        `file://${path.join(__dirname, "build", "index.html")}`;
    win.loadURL(startUrl);
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
