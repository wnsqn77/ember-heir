// 잿불의 계승자 — PC (Electron) launcher. Loads the built game from app/index.html.
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    backgroundColor: '#000000', title: '잿불의 계승자', autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'), { query: { pc: '1' } });
  // the settings screen of the game asks for full screen here (preload.js: window.pcWin)
  const tell = () => { if (!win.isDestroyed()) win.webContents.send('pc-full-is', win.isFullScreen()); };
  win.on('enter-full-screen', tell); win.on('leave-full-screen', tell); win.webContents.on('did-finish-load', tell);
  ipcMain.removeAllListeners('pc-full'); ipcMain.on('pc-full', (e, on) => { if (!win.isDestroyed()) win.setFullScreen(!!on); });
  // F11 / Alt+Enter: fullscreen. Ctrl+Shift+I: devtools for debugging.
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.control && input.shift && input.key.toLowerCase() === 'i') win.webContents.toggleDevTools();
  });
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
