// ──────────────────────── Части контента ─────────────────────────

interface TextContentPart {
  type: 'text';
  text: string;
}

interface ImageContentPart {
  type: 'image_url';
  image_url: {
    url: string;
    detail?: 'low' | 'high' | 'original' | 'auto';
  };
}

type FileContentPart =
  | {
      type: 'file';
      file_id: string;
      file_data?: string;
      filename?: string;
    }
  | {
      type: 'file';
      file_data: string;
      filename?: string;
      file_id?: string;
    };

type ContentPart = TextContentPart | ImageContentPart | FileContentPart;

// ─────────────────────── Сообщения запроса ───────────────────────

interface SystemMessage {
  role: 'system';
  content: string;
  name?: string;
}

interface UserMessage {
  role: 'user';
  content: string | ContentPart[];
  name?: string;
}

interface AssistantMessage {
  role: 'assistant';
  content: string | null;
  name?: string;
  prefix?: boolean;
  reasoning_content?: string | null;
  server_tool_calls?: ServerToolStep[]; //Здесь не понятно
}

interface ToolMessage {
  role: 'tool';
  content: string | ContentPart[];
  tool_call_id: string;
}

interface LatestReminderMessage {
  role: 'latest_reminder';
  content: string;
}

type ChatMessage =
  | SystemMessage
  | UserMessage
  | AssistantMessage
  | ToolMessage
  | LatestReminderMessage;

// ─────────────────────────── Инструменты ─────────────────────────

interface FunctionTool {
  type: 'function';
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
    strict?: boolean;
  };
}

interface WebTool {
  type: 'deepseek_web_search' | 'deepseek_read_url';
}

type Tool = FunctionTool | WebTool;

type ToolChoice =
  | 'none'
  | 'auto'
  | 'required'
  | { type: 'function'; function: { name: string } };

interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

interface ServerToolCall {
  index: number;
  id: string;
  type: 'deepseek_web_search' | 'deepseek_read_url';
  kind:
    | 'search'
    | 'deep_search'
    | 'read_link'
    | 'image_search'
    | 'deep_image_search';
  action: ServerToolAction;
  status: 'completed' | 'failed';
  sources?: SearchSource[];
  page?: PageInfo;
  signature?: string;
  error?: 'url_not_accessible' | 'url_not_allowed' | 'unavailable';
}

interface ServerToolStep {
  index: number;
  reasoning_content?: string;
  calls: ServerToolCall[];
}

type ServerToolAction =
  | { type: 'search'; queries: string[] }
  | { type: 'open_page'; url: string }
  | { type: 'find_in_page'; url: string; pattern: string }
  | { type: 'read_link'; url: string };

export type ServerToolEvent =
  | { type: 'step_reasoning_done'; step: number }
  | {
      type: 'call_started';
      step: number;
      call: number;
      action: ServerToolAction;
    }
  | {
      type: 'call_completed';
      step: number;
      call: number;
      status: 'completed' | 'failed';
      sources?: SearchSource[];
      page?: PageInfo;
      error?: 'url_not_accessible' | 'url_not_allowed' | 'unavailable';
    };

// ───────────────────────────── Запрос ────────────────────────────

interface ChatCompletionRequestBase {
  model: string;
  messages: [ChatMessage, ...ChatMessage[]];
  thinking?: { type: 'enabled' | 'disabled' } | null;
  reasoning_effort?: 'none' | 'low' | 'high' | 'max' | null;
  max_tokens?: number | null;
  response_format?: { type: 'text' | 'json_object' } | null;
  stop?: string | string[] | null;
  temperature?: number | null;
  top_p?: number | null;
  tools?: Tool[] | null;
  tool_choice?: ToolChoice | null;
  safety_check?: { level: 'low' | 'high' } | null;
  title?: { enabled: boolean } | null;
  logprobs?: boolean | null;
  top_logprobs?: number | null;
  user_id?: string | null;
}

interface ChatCompletionRequestNonStreaming extends ChatCompletionRequestBase {
  stream?: false | null;
  stream_options?: null;
}

interface ChatCompletionRequestStreaming extends ChatCompletionRequestBase {
  stream: true;
  stream_options?: { include_usage?: boolean } | null;
}

// ───────────────────────── Logprobs ───────────────────────

interface TopLogprobs {
  token: string;
  logprob: number;
  bytes: number[] | null;
}

interface LogProb {
  token: string;
  logprob: number;
  bytes: number[] | null;
  top_logprobs?: TopLogprobs[] | null;
}

interface Logprobs {
  content: LogProb[] | null;
  reasoning_content?: LogProb[] | null;
}

// ───────────────────────── Usage ───────────────────────

interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  prompt_tokens_details: { cached_tokens?: number };
  prompt_cache_hit_tokens: number;
  prompt_cache_miss_tokens: number;
  total_tokens: number;
  completion_tokens_details?: {
    reasoning_tokens?: number;
    safety_tokens?: number;
  };
  server_tool_use?: {
    tool_search?: number;
    tool_fetch?: number;
    tool_image_search?: number;
  };
}

// ───────────────────── Ответ без стриминга ───────────────────────

interface UrlCitation {
  type: 'url_citation';
  url_citation: {
    url: string;
    title: string;
    start_index: number;
    end_index: number;
  };
}

interface SearchSource {
  type: 'url';
  url: string;
  title: string;
  snippet: string;
  site_name: string | null;
  site_icon: string | null;
  published_at: string;
}

interface PageInfo {
  url: string;
  title: string;
  published_at: string;
}

interface ResponseMessage {
  role: 'assistant';
  content: string | null;
  reasoning_content?: string | null;
  tool_calls?: ToolCall[];
  annotations?: UrlCitation[];
  server_tool_calls?: ServerToolStep[];
  title?: string;
  refusal?: string;
}

interface Choice {
  index: number;
  finish_reason:
    | 'stop'
    | 'length'
    | 'content_filter'
    | 'tool_calls'
    | 'insufficient_system_resource'
    | 'aborted';
  message: ResponseMessage;
  logprobs: LogProb | null;
}

// ───────────────────────── Стриминг (SSE) ────────────────────────

interface ToolCallDelta {
  index: number;
  id?: string;
  type?: 'function';
  function?: {
    name?: string;
    arguments?: string;
  };
}

interface Delta {
  role?: 'assistant';
  content?: string | null;
  reasoning_content?: string | null;
  tool_calls?: ToolCallDelta[];
  annotations?: UrlCitation[];
  server_tool_calls?: ServerToolStep[];
  title?: string;
  refusal?: string;
  server_tool_event?: ServerToolEvent;
}

interface ChunkChoice {
  index: number;
  delta: Delta;
  finish_reason:
    | 'stop'
    | 'length'
    | 'content_filter'
    | 'tool_calls'
    | 'insufficient_system_resource'
    | 'aborted'
    | null;
  logprobs?: Logprobs | null;
  server_tool_event?: ServerToolEvent;
}

export type DeepSeekRequest =
  ChatCompletionRequestNonStreaming | ChatCompletionRequestStreaming;

export interface DeepSeekResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  system_fingerprint: string;
  choices: Choice[];
  usage?: Usage;
}

export interface DeepSeekChunkResponse {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  system_fingerprint: string;
  choices: ChunkChoice[];
  usage?: Usage | null;
}
