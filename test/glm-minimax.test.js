'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { GlmAsrStream } = require('../src/main/stt/glmAsr');
const { MinimaxAsrStream, mapLanguage } = require('../src/main/stt/minimaxAsr');
const { PROVIDERS } = require('../src/main/config');
const { generateAnswerStream } = require('../src/main/openaiCompat');

test('GLM ASR: sends multipart model/file and reads text', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, opts });
    return { ok: true, json: async () => ({ text: 'hello from GLM' }) };
  };
  const transcripts = [];
  const stream = new GlmAsrStream({
    apiKey: 'test-glm-key',
    fetchImpl: fakeFetch,
    onTranscript: (r) => transcripts.push(r),
  });
  await stream.transcribe(Buffer.alloc(3200, 1));
  assert.equal(calls[0].url, 'https://open.bigmodel.cn/api/paas/v4/audio/transcriptions');
  assert.equal(calls[0].opts.headers.Authorization, 'Bearer test-glm-key');
  assert.equal(calls[0].opts.body.get('model'), 'glm-asr-2512');
  assert.equal(calls[0].opts.body.get('stream'), 'false');
  assert.ok(calls[0].opts.body.get('file'));
  assert.deepEqual(transcripts, [{ text: 'hello from GLM', isFinal: true }]);
});

test('MiniMax ASR: sends language header and reads text', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, opts });
    return { ok: true, json: async () => ({ text: 'hello from MiniMax', duration: 1.2 }) };
  };
  const transcripts = [];
  const stream = new MinimaxAsrStream({
    apiKey: 'test-minimax-key',
    language: 'en-US',
    fetchImpl: fakeFetch,
    onTranscript: (r) => transcripts.push(r),
  });
  await stream.transcribe(Buffer.alloc(3200, 1));
  assert.equal(calls[0].url, 'https://api.minimax.cn/v1/speech_to_text');
  assert.equal(calls[0].opts.headers.Authorization, 'Bearer test-minimax-key');
  assert.equal(calls[0].opts.headers.language, 'en');
  assert.equal(calls[0].opts.body.get('model'), 'asr-1.0');
  assert.ok(calls[0].opts.body.get('file'));
  assert.deepEqual(transcripts, [{ text: 'hello from MiniMax', isFinal: true }]);
  assert.equal(mapLanguage('multi'), '');
  assert.equal(mapLanguage('zh'), 'zh');
  assert.equal(mapLanguage('en-US'), 'en');
});

test('GLM and MiniMax answer provider config', () => {
  assert.equal(PROVIDERS.glm.baseURL, 'https://open.bigmodel.cn/api/paas/v4/chat/completions');
  assert.equal(PROVIDERS.glm.defaultModel, 'glm-5.4');
  assert.equal(PROVIDERS.glm.secret, 'glm');
  assert.equal(PROVIDERS.minimax.baseURL, 'https://api.minimax.cn/v1/chat/completions');
  assert.equal(PROVIDERS.minimax.defaultModel, 'MiniMax-M4');
  assert.equal(PROVIDERS.minimax.secret, 'minimax');
  assert.equal(PROVIDERS.minimax.omitTemperature, true);
});

test('OpenAI-compatible client omits temperature for MiniMax thinking models', async () => {
  const bodies = [];
  const originalFetch = global.fetch;
  global.fetch = async (_url, opts) => {
    bodies.push(JSON.parse(opts.body));
    return new Response(
      'data: {"choices":[{"delta":{"reasoning_content":"hmm"}}]}\n\ndata: {"choices":[{"delta":{"content":"Hi"}}]}\n\ndata: [DONE]\n\n',
      {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      },
    );
  };
  try {
    const text = await generateAnswerStream({
      apiKey: 'k',
      baseURL: 'https://api.minimax.cn/v1/chat/completions',
      model: 'MiniMax-M4',
      systemInstruction: 's',
      userText: 'u',
      maxOutputTokens: 100,
      omitTemperature: true,
    });
    assert.equal(text, 'Hi');
    assert.equal('temperature' in bodies[0], false);
    assert.equal(bodies[0].stream, true);

    await generateAnswerStream({
      apiKey: 'k',
      baseURL: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
      model: 'glm-5.4',
      systemInstruction: 's',
      userText: 'u',
      maxOutputTokens: 100,
    });
    assert.equal(bodies[1].temperature, 0.6);
  } finally {
    global.fetch = originalFetch;
  }
});
