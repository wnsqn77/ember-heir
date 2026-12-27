// 잿불의 계승자 — the little bridge between the game page and its window (full screen in the settings screen)
const { contextBridge, ipcRenderer } = require('electron');
let full = false;
ipcRenderer.on('pc-full-is', (e, on) => { full = !!on; });
contextBridge.exposeInMainWorld('pcWin', { full: on => ipcRenderer.send('pc-full', !!on), isFull: () => full });
