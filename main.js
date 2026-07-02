require('dotenv').config();

const path = require('path');
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  nativeImage,
  screen,
  ipcMain,
  session,
} = require('electron');
const { createHotkey } = require('./src/hotkey');
const { transcribe } = require('./src/sarvam');
const { typeText } = require('./src/typer');

const W = 320;
const H = 56;

let win = null;
let tray = null;
let stopHotkey = null;
let recording = false;
let busy = false;

const ICON =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGD4z0ABYBw1gGE0DBhGwwAGBgZGBgZGBgZGBgZGBgZGBgYGAJ8BBQ0qJ8kAAAAASUVORK5CYII=';

function send(channel, ...args) {
  if (win && !win.isDestroyed()) {
    win.webContents.send(channel, ...args);
  }
}

function show() {
  if (!win) return;
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  win.setPosition(Math.round((width - W) / 2), 16);
  win.showInactive();
}

function hide() {
  if (win) win.hide();
}

function createWindow() {
  win = new BrowserWindow({
    width: W,
    height: H,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function createTray() {
  tray = new Tray(nativeImage.createFromDataURL(ICON).resize({ width: 16, height: 16 }));
  tray.setToolTip('CrispR — Hold Alt+M');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Quit', click: () => app.quit() },
    ])
  );
}

function onHoldStart() {
  if (busy || recording) return;
  recording = true;
  show();
  send('recording-start');
}

function onHoldStop() {
  if (!recording) return;
  recording = false;
  busy = true;
  send('transcribing');
  send('recording-stop');
}

async function onAudio(payload) {
  try {
    if (!payload?.data?.length) {
      throw new Error('No audio captured');
    }
    const buf = Buffer.from(payload.data.buffer, payload.data.byteOffset, payload.data.byteLength);
    const text = await transcribe(buf, payload.mimeType || 'audio/webm');
    await typeText(text);
    send('done', text);
    setTimeout(hide, 600);
  } catch (err) {
    console.error(err);
    send('error', err.message);
    setTimeout(hide, 1200);
  } finally {
    busy = false;
  }
}

function onRecordingFailed(msg) {
  busy = false;
  recording = false;
  send('error', msg || 'Recording failed');
  setTimeout(hide, 1200);
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_w, p, cb) => cb(p === 'media'));
  session.defaultSession.setPermissionCheckHandler((_w, p) => p === 'media');

  createWindow();
  createTray();

  ipcMain.on('renderer-ready', () => {
    send('warm-mic');
    stopHotkey = createHotkey({ onStart: onHoldStart, onStop: onHoldStop });
  });

  ipcMain.on('audio-captured', (_e, payload) => onAudio(payload));
  ipcMain.on('recording-failed', (_e, msg) => onRecordingFailed(msg));
});

app.on('window-all-closed', (e) => e.preventDefault());
app.on('before-quit', () => {
  if (stopHotkey) stopHotkey();
});
