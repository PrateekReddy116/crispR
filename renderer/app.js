const bar = document.getElementById('bar');
const label = document.getElementById('label');
const wave = document.getElementById('waveform');
const mic = new AudioRecorder();

function ui(state, text) {
  bar.className = 'bar visible' + (state === 'done' ? ' done' : state === 'error' ? ' error' : '');
  wave.className = 'waveform ' + (state === 'recording' ? 'recording' : state === 'transcribing' ? 'transcribing' : 'idle');
  label.className = 'label' + (state === 'done' ? ' done' : state === 'error' ? ' error' : '');
  label.textContent = text
    || (state === 'recording' ? 'Listening...'
      : state === 'transcribing' ? 'Transcribing...'
      : state === 'done' ? 'Done ✓'
      : state === 'error' ? 'Error'
      : '');
}

window.crispr.onWarmMic(() => mic.init().catch(() => {}));

window.crispr.onStart(async () => {
  try {
    await mic.init();
    mic.start();
    ui('recording');
  } catch {
    ui('error', 'Mic denied');
    window.crispr.sendFail('Mic denied');
  }
});

window.crispr.onStop(async () => {
  try {
    const payload = await mic.stop();
    if (!payload) {
      ui('error', 'No audio');
      window.crispr.sendFail('No audio');
      return;
    }
    window.crispr.sendAudio(payload);
  } catch {
    ui('error', 'Failed');
    window.crispr.sendFail('Failed');
  }
});

window.crispr.onTranscribing(() => ui('transcribing'));
window.crispr.onDone(() => ui('done'));
window.crispr.onError((m) => ui('error', m.length > 30 ? m.slice(0, 30) + '…' : m));

window.crispr.ready();
