const { uIOhook, UiohookKey } = require('uiohook-napi');

const M = UiohookKey.M;

function chordDown(e) {
  const alt = e.altKey;
  const ctrlShift = e.ctrlKey && e.shiftKey;
  return e.keycode === M && (alt || ctrlShift);
}

function isModifierKey(code) {
  return code === M
    || code === UiohookKey.Alt
    || code === UiohookKey.AltRight
    || code === UiohookKey.Ctrl
    || code === UiohookKey.CtrlRight
    || code === UiohookKey.Shift
    || code === UiohookKey.ShiftRight;
}

function createHotkey({ onStart, onStop }) {
  let holding = false;

  const onKeydown = (e) => {
    if (!holding && chordDown(e)) {
      holding = true;
      onStart();
    }
  };

  const onKeyup = (e) => {
    if (holding && isModifierKey(e.keycode)) {
      holding = false;
      onStop();
    }
  };

  uIOhook.on('keydown', onKeydown);
  uIOhook.on('keyup', onKeyup);
  uIOhook.start();

  return () => {
    uIOhook.removeListener('keydown', onKeydown);
    uIOhook.removeListener('keyup', onKeyup);
    uIOhook.stop();
  };
}

module.exports = { createHotkey };
