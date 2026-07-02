const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('crispr', {
  ready: () => ipcRenderer.send('renderer-ready'),
  onStart: (fn) => ipcRenderer.on('recording-start', fn),
  onStop: (fn) => ipcRenderer.on('recording-stop', fn),
  onTranscribing: (fn) => ipcRenderer.on('transcribing', fn),
  onDone: (fn) => ipcRenderer.on('done', (_e, t) => fn(t)),
  onError: (fn) => ipcRenderer.on('error', (_e, m) => fn(m)),
  onWarmMic: (fn) => ipcRenderer.on('warm-mic', fn),
  sendAudio: (p) => ipcRenderer.send('audio-captured', p),
  sendFail: (m) => ipcRenderer.send('recording-failed', m),
});
