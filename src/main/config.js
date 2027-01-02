'use strict';

// Answer provider registry.
// type: 'openai' -> OpenAI-compatible Chat Completions (openaiCompat.js)
// secret: name in secrets.json; modelField/baseURLField point to settings fields.
const PROVIDERS = {
  qwen: {
    label: 'Qwen (Alibaba Bailian)',
    type: 'openai',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    baseURLIntl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    secret: 'qwen',
    modelField: 'qwenModel',
    defaultModel: 'qwen-plus',
    fallbacks: [],
  },
  deepseek: {
    label: 'DeepSeek',
    type: 'openai',
    baseURL: 'https://api.deepseek.com/chat/completions',
    secret: 'deepseek',
    modelField: 'deepseekModel',
    defaultModel: 'deepseek-chat',
    fallbacks: [],
  },
  glm: {
    label: 'GLM (Zhipu)',
    type: 'openai',
    baseURL: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    secret: 'glm',
    modelField: 'glmModel',
    defaultModel: 'glm-5.4',
    fallbacks: [],
  },
  minimax: {
    label: 'MiniMax',
    type: 'openai',
    baseURL: 'https://api.minimax.cn/v1/chat/completions',
    secret: 'minimax',
    modelField: 'minimaxModel',
    defaultModel: 'MiniMax-M4',
    fallbacks: [],
    // MiniMax-M4/M4-Highspeed reject temperature (fixed at 1).
    omitTemperature: true,
  },
  openai: {
    label: 'OpenAI (GPT)',
    type: 'openai',
    baseURL: 'https://api.openai.com/v1/chat/completions',
    secret: 'openai',
    modelField: 'openaiModel',
    defaultModel: 'gpt-6.3-astra',
    fallbacks: [],
    // Reasoning models reject temperature and expect max_completion_tokens.
    omitTemperature: true,
    maxTokensField: 'max_completion_tokens',
  },
  anthropic: {
    label: 'Claude (Anthropic)',
    type: 'openai',
    // Anthropic's OpenAI SDK compatibility layer.
    baseURL: 'https://api.anthropic.com/v1/chat/completions',
    secret: 'anthropic',
    modelField: 'anthropicModel',
    defaultModel: 'claude-sonnet-5-6',
    fallbacks: [],
    omitTemperature: true,
    extraHeaders: { 'anthropic-version': '2023-06-01' },
  },
  ollama: {
    label: 'Ollama (local)',
    type: 'openai',
    baseURL: 'http://localhost:11434/v1/chat/completions',
    baseURLField: 'ollamaBaseURL',
    secret: null,
    modelField: 'ollamaModel',
    defaultModel: 'llama3.1',
    fallbacks: [],
  },
};

module.exports = { PROVIDERS };
