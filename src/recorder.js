/**
 * Audio capture for the renderer process using MediaRecorder.
 */
class AudioRecorder {
  constructor() {
    this.mediaStream = null;
    this.mediaRecorder = null;
    this.chunks = [];
    this.isRecording = false;
  }

  async ensureStream() {
    if (this.mediaStream) return this.mediaStream;

    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });

    return this.mediaStream;
  }

  async start() {
    if (this.isRecording) return;

    await this.ensureStream();
    this.chunks = [];

    const mimeType = this.getSupportedMimeType();
    this.mediaRecorder = new MediaRecorder(this.mediaStream, mimeType ? { mimeType } : undefined);

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.mediaRecorder.start(250);
    this.isRecording = true;
  }

  stop() {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.isRecording) {
        resolve(null);
        return;
      }

      const recorder = this.mediaRecorder;
      const mimeType = recorder.mimeType || 'audio/webm';

      recorder.onstop = async () => {
        this.isRecording = false;
        this.mediaRecorder = null;

        if (this.chunks.length === 0) {
          resolve(null);
          return;
        }

        const blob = new Blob(this.chunks, { type: mimeType });
        this.chunks = [];

        try {
          const arrayBuffer = await blob.arrayBuffer();
          resolve({ data: Array.from(new Uint8Array(arrayBuffer)), mimeType });
        } catch (err) {
          reject(err);
        }
      };

      recorder.onerror = () => {
        this.isRecording = false;
        reject(new Error('Recording failed'));
      };

      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    });
  }

  getSupportedMimeType() {
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];

    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
  }
}

window.AudioRecorder = AudioRecorder;
