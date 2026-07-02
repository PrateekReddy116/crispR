class AudioRecorder {
  constructor() {
    this.stream = null;
    this.recorder = null;
    this.chunks = [];
  }

  async init() {
    if (this.stream) return;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  }

  start() {
    if (!this.stream) throw new Error('Mic not ready');
    this.chunks = [];
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';
    this.recorder = new MediaRecorder(this.stream, { mimeType: mime });
    this.recorder.ondataavailable = (e) => {
      if (e.data.size) this.chunks.push(e.data);
    };
    this.recorder.start(100);
  }

  stop() {
    return new Promise((resolve, reject) => {
      if (!this.recorder || this.recorder.state === 'inactive') {
        resolve(null);
        return;
      }
      const mime = this.recorder.mimeType || 'audio/webm';
      this.recorder.onstop = async () => {
        this.recorder = null;
        if (!this.chunks.length) {
          resolve(null);
          return;
        }
        const blob = new Blob(this.chunks, { type: mime });
        this.chunks = [];
        const ab = await blob.arrayBuffer();
        resolve({ data: new Uint8Array(ab), mimeType: mime });
      };
      this.recorder.onerror = () => reject(new Error('Recording failed'));
      this.recorder.requestData();
      this.recorder.stop();
    });
  }
}

window.AudioRecorder = AudioRecorder;
