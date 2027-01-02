'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { OpenAiAsrStream } = require('../src/main/stt/openaiAsr');
const { GlmAsrStream } = require('../src/main/stt/glmAsr');
const { MinimaxAsrStream } = require('../src/main/stt/minimaxAsr');
const { PROVIDERS } = require('../src/main/config');
const { generateAnswerStream } = require('../src/main/openaiCompat');

test('OpenAI ASR: sends model/file and reads text', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, opts });
    return { ok: true, json: async () => ({ text: 'hello from OpenAI' }) };
  };
  const transcripts = [];
  const stream = new OpenAiAsrStream({
    apiKey: 'test-openai-key',
    fetchImpl: fakeFetch,
    onTranscript: (r) => transcripts.push(r),
  });
  await stream.transcribe(Buffer.alloc(3200, 1));
  assert.equal(calls[0].url, 'https://api.openai.com/v1/audio/transcriptions');
  assert.equal(calls[0].opts.headers.Authorization, 'Bearer test-openai-key');
  assert.equal(calls[0].opts.body.get('model'), 'gpt-transcribe');
  assert.ok(calls[0].opts.body.get('file'));
  assert.deepEqual(transcripts, [{ text: 'hello from OpenAI', isFinal: true }]);
});

test('GLM/MiniMax ASR ignore the Qwen ASR model argument', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, opts });
    return { ok: true, json: async () => ({ text: 'ok' }) };
  };
  const glm = new GlmAsrStream({
    apiKey: 'k',
    model: 'qwen3-asr-flash-realtime',
    fetchImpl: fakeFetch,
  });
  await glm.transcribe(Buffer.alloc(3200, 1));
  assert.equal(calls[0].opts.body.get('model'), 'glm-asr-2512');
  const mini = new MinimaxAsrStream({
    apiKey: 'k',
    model: 'qwen3-asr-flash-realtime',
    fetchImpl: fakeFetch,
  });
  await mini.transcribe(Buffer.alloc(3200, 1));
  assert.equal(calls[1].opts.body.get('model'), 'asr-1.0');
});

test('OpenAI and Claude answer provider config', () => {
  assert.equal(PROVIDERS.openai.baseURL, 'https://api.openai.com/v1/chat/completions');
  assert.equal(PROVIDERS.openai.defaultModel, 'gpt-6.3-astra');
  assert.equal(PROVIDERS.openai.secret, 'openai');
  assert.equal(PROVIDERS.openai.omitTemperature, true);
  assert.equal(PROVIDERS.openai.maxTokensField, 'max_completion_tokens');
  assert.equal(PROVIDERS.anthropic.baseURL, 'https://api.anthropic.com/v1/chat/completions');
  assert.equal(PROVIDERS.anthropic.defaultModel, 'claude-sonnet-5-6');
  assert.equal(PROVIDERS.anthropic.secret, 'anthropic');
  assert.equal(PROVIDERS.anthropic.omitTemperature, true);
  assert.equal(PROVIDERS.anthropic.extraHeaders['anthropic-version'], '2023-06-01');
});

test('OpenAI request omits temperature and uses max_completion_tokens', async () => {
  const bodies = [];
  const originalFetch = global.fetch;
  global.fetch = async (_url, opts) => {
    bodies.push(JSON.parse(opts.body));
    return new Response('data: {"choices":[{"delta":{"content":"Hi"}}]}\n\ndata: [DONE]\n\n', {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });
  };
  try {
    const text = await generateAnswerStream({
      apiKey: 'k',
      baseURL: PROVIDERS.openai.baseURL,
      model: PROVIDERS.openai.defaultModel,
      systemInstruction: 's',
      userText: 'u',
      maxOutputTokens: 100,
      omitTemperature: true,
      maxTokensField: 'max_completion_tokens',
    });
    assert.equal(text, 'Hi');
    assert.equal('temperature' in bodies[0], false);
    assert.equal('max_tokens' in bodies[0], false);
    assert.equal(bodies[0].max_completion_tokens, 100);
  } finally {
    global.fetch = originalFetch;
  }
});

test('Claude request sends Anthropic header and max_tokens', async () => {
  const calls = [];
  const originalFetch = global.fetch;
  global.fetch = async (url, opts) => {
    calls.push({ url, opts });
    return new Response(
      'data: {"choices":[{"delta":{"content":"Hi Claude"}}]}\n\ndata: [DONE]\n\n',
      {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      },
    );
  };
  try {
    const text = await generateAnswerStream({
      apiKey: 'k',
      baseURL: PROVIDERS.anthropic.baseURL,
      model: PROVIDERS.anthropic.defaultModel,
      systemInstruction: 's',
      userText: 'u',
      maxOutputTokens: 100,
      omitTemperature: true,
      extraHeaders: PROVIDERS.anthropic.extraHeaders,
    });
    assert.equal(text, 'Hi Claude');
    assert.equal(calls[0].url, 'https://api.anthropic.com/v1/chat/completions');
    assert.equal(calls[0].opts.headers['anthropic-version'], '2023-06-01');
    assert.equal(calls[0].opts.headers.Authorization, 'Bearer k');
    assert.equal(calls[0].opts.headers['Content-Type'], 'application/json');
    const body = JSON.parse(calls[0].opts.body);
    assert.equal('temperature' in body, false);
    assert.equal(body.max_tokens, 100);
  } finally {
    global.fetch = originalFetch;
  }
});
