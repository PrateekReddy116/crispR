const { Blob } = require('buffer');

const SARVAM_STT_URL = 'https://api.sarvam.ai/speech-to-text';
const DEFAULT_MODEL = 'saarika:v2.5';

function mimeToExtension(mimeType) {
  const base = mimeType.split(';')[0].trim().toLowerCase();
  const map = {
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/ogg': 'ogg',
    'audio/mp4': 'm4a',
    'audio/m4a': 'm4a',
    'audio/mpeg': 'mp3',
    'audio/mp3': 'mp3',
  };
  return map[base] || 'webm';
}

function extractErrorMessage(body, status) {
  return (
    body?.error?.message ||
    body?.message ||
    body?.detail ||
    `Sarvam API error (${status})`
  );
}

/**
 * Transcribe audio via Sarvam AI Speech-to-Text REST API.
 */
async function transcribe(audioBuffer, mimeType = 'audio/webm', options = {}) {
  const apiKey = options.apiKey || process.env.SARVAM_API_KEY;
  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error('SARVAM_API_KEY is not configured. Add it to your .env file.');
  }

  if (!audioBuffer?.length) {
    throw new Error('Audio buffer is empty.');
  }

  const cleanMime = mimeType.split(';')[0].trim();
  const extension = mimeToExtension(cleanMime);
  const filename = `recording.${extension}`;

  const form = new FormData();
  form.append('file', new Blob([audioBuffer], { type: cleanMime }), filename);
  form.append('model', options.model || DEFAULT_MODEL);
  form.append('language_code', options.languageCode || 'unknown');

  const response = await fetch(SARVAM_STT_URL, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
    },
    body: form,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(extractErrorMessage(body, response.status));
  }

  const transcript = body?.transcript?.trim();
  if (!transcript) {
    throw new Error('No speech detected in the recording.');
  }

  return transcript;
}

module.exports = { transcribe, SARVAM_STT_URL, DEFAULT_MODEL };
