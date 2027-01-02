'use strict';

const { FileAsrStream, pcm16ToWav } = require('./fileAsr');

const ENDPOINT = 'https://open.bigmodel.cn/api/paas/v4/audio/transcriptions';
const MODEL = 'glm-asr-2512';

class GlmAsrStream extends FileAsrStream {
  constructor(opts = {}) {
    super(opts);
    this.endpoint = opts.endpoint || ENDPOINT;
    this.model = MODEL;
    this.fetchImpl = opts.fetchImpl || ((...args) => fetch(...args));
  }

  async transcribe(pcm) {
    if (!pcm.length) return;
    const wav = pcm16ToWav(pcm, this.sampleRate);
    const form = new FormData();
    form.append('model', this.model);
    form.append('stream', 'false');
    form.append('file', new Blob([wav], { type: 'audio/wav' }), 'segment.wav');
    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await this.fetchImpl(this.endpoint, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.apiKey}` },
          body: form,
        });
        if (!res.ok) {
          let detail = '';
          try {
            detail = (await res.text()).slice(0, 240);
          } catch (_e) {
            /* ignore */
          }
          const err = new Error(`GLM ASR 失败 (${res.status})${detail ? `: ${detail}` : ''}`);
          err.status = res.status;
          throw err;
        }
        const data = await res.json();
        const text = String(data.text || '').trim();
        if (text) this.onTranscript({ text, isFinal: true });
        return;
      } catch (e) {
        lastErr = e;
        if (e.status && [429, 500, 503, 504].includes(e.status) && attempt === 0) {
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        break;
      }
    }
    if (lastErr) this.onState('error', lastErr.message || 'GLM ASR 失败');
  }
}

module.exports = { GlmAsrStream, ENDPOINT, MODEL };
