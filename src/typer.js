const { clipboard } = require('electron');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);
const TYPE_DELAY_MS = 80;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function typeText(text, options = {}) {
  const delay = options.delayMs ?? TYPE_DELAY_MS;

  clipboard.writeText(text);
  await sleep(delay);
  await pasteText();

  return { method: 'clipboard-paste', clipboard: true };
}

async function pasteText() {
  if (process.platform === 'win32') {
    await execFileAsync(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        "$wshell = New-Object -ComObject WScript.Shell; $wshell.SendKeys('^v')",
      ],
      { windowsHide: true, timeout: 3000 }
    );
    return;
  }

  const { uIOhook, UiohookKey } = require('uiohook-napi');
  const modifier = process.platform === 'darwin' ? UiohookKey.Meta : UiohookKey.Ctrl;
  uIOhook.keyTap(UiohookKey.V, [modifier]);
}

module.exports = { typeText, TYPE_DELAY_MS };
