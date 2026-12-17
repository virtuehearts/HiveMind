export interface RouterDecision {
  intent: string;
  needsContext: boolean;
  tags: string[];
  notes?: string;
  transformedQuery?: string;
  rerankCriteria?: string;
}

export interface ChatCompletion {
  reply: string;
  model: string;
  latencyMs?: number;
  tokens?: number;
  contextUsed?: ConversationTurn[];
  decision?: RouterDecision;
  receipt?: {payload: {id:string}; signature:string; publicKey:string};
  retrieval?: {mode:string; warnings:string[]};
}

export interface RemoteConnectionStatus {
  ok: boolean;
  status: number;
  message: string;
  model: string;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface MemoryBlock {
  id: string;
  title: string;
  content: string;
  intent: string;
  tags: string[];
  source: string;
  createdAt: string;
  updatedAt: string;
  summary: string;
  score: number;
  size?: number;
  labels?: string[];
  notes?: string;
  genre?: string;
  isPrivate?: boolean;
  relevance?: number;
  overallScore?: number;
}

export type MemoryBlockUpdate = Partial<
  Pick<
    MemoryBlock,
    'title' | 'tags' | 'labels' | 'notes' | 'genre' | 'isPrivate' | 'relevance' | 'overallScore'
  >
>;

export interface MemoryStatus {
  totalBlocks: number;
  intents: { intent: string; count: number }[];
  topTags: string[];
  storagePath: string;
  lastUpdated: string | null;
  index?: { byIntent: Record<string, string[]>; byTag: Record<string, string[]> };
}

export interface EmuMount {
  id: string;
  name: string;
  description?: string;
  tags: string[];
  path: string;
  blockCount: number;
  sizeBytes?: number;
  lastModified?: string;
}

export interface UploadChunkArtifacts {
  id: string;
  filename: string;
  mimeType: string;
  createdAt: string;
  rawDir: string;
  chunks: ScrapedChunkRecord[];
  buildDir: string;
  manifestPath: string;
}

export interface ScrapedChunkRecord {
  url: string;
  file: string;
  bytes: number;
  characters: number;
  approxTokens: number;
}

export type QueryGenerationStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface QueryGenerationResult {
  id: string;
  query: string;
  status: 'pending' | 'running' | 'succeeded' | 'failed';
  response?: string;
  filePath?: string;
  error?: string;
  startedAt?: string;
  finishedAt?: string;
}

export interface QueryGenerationJob {
  id: string;
  model: string;
  prompt: string;
  status: QueryGenerationStatus;
  createdAt: string;
  updatedAt: string;
  total: number;
  completed: number;
  failed: number;
  generatedDir: string;
  items: QueryGenerationResult[];
}

export type EmuBuildStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface EmuBuildLog {
  step: string;
  message: string;
  timestamp: string;
}

export interface EmuBuildMetadata {
  id: string;
  name: string;
  trained_by: string;
  trained_at: string;
  approx_tokens: number;
  source_urls: string[];
  query_prompts: string[];
  embedding_model: string;
  chunk_count: number;
  dataset_size_bytes: number;
  notesPath: string;
  lanceDbPath: string;
}

export type EmuBuildStepStatus = 'pending' | 'running' | 'completed' | 'failed';

export type EmuBuildStepKey = 'init' | 'embed' | 'package' | 'cleanup';

export interface EmuBuildStep {
  key: EmuBuildStepKey;
  status: EmuBuildStepStatus;
  startedAt?: string;
  finishedAt?: string;
  message?: string;
}

export interface EmuBuildInputs {
  manifestPath: string;
  name?: string;
  trainedBy?: string;
  queryPrompts?: string[];
  signArtifacts?: boolean;
}

export interface EmuBuildArtifacts {
  buildDir: string;
  outputDir?: string;
  archivePath?: string;
  metadataPath?: string;
  signaturePath?: string;
  manifestPath: string;
}

export interface EmuBuildJob {
  id: string;
  name: string;
  status: EmuBuildStatus;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  finishedAt?: string;
  outputDir?: string;
  archivePath?: string;
  metadataPath?: string;
  signaturePath?: string;
  metadata?: EmuBuildMetadata;
  logs: EmuBuildLog[];
  steps: EmuBuildStep[];
  artifacts: EmuBuildArtifacts;
  inputs: EmuBuildInputs;
  error?: string;
}

export function resolveDefaultApiBase() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  if (typeof window !== 'undefined') {
    const { origin, hostname, protocol } = window.location;

    const forwarded = origin.match(/^https?:\/\/(\d+)-(.*)$/);
    if (forwarded) {
      return `${protocol}//4000-${forwarded[2]}`;
    }

    // GitHub Codespaces and similar environments use domain-based port forwarding
    // with the port embedded as the final "-####" segment of the hostname.
    // Example: https://my-space-5173.app.github.dev -> https://my-space-4000.app.github.dev
    const subdomainPortMatch = hostname.match(/^(.*-)(\d+)(\..*)$/);
    if (subdomainPortMatch) {
      return `${protocol}//${subdomainPortMatch[1]}4000${subdomainPortMatch[3]}`;
    }

    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `${protocol}//${hostname}:4000`;
    }
  }

  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4000';
}

const DEFAULT_API_BASE = resolveDefaultApiBase();

function getApiBase() {
  if (typeof localStorage === 'undefined') return DEFAULT_API_BASE;
  const override = localStorage.getItem('apiBaseOverride');
  return override || DEFAULT_API_BASE;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${getApiBase()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBase()}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

export function fetchRouterDecision(message: string, sessionId: string) {
  return postJson<RouterDecision>('/api/route', { message, sessionId });
}

export function fetchChatCompletion(message: string, sessionId: string, transformedQuery?: string) {
  return postJson<ChatCompletion>('/api/chat', { message, sessionId, transformedQuery });
}

export function testRemoteConnection(apiKey?: string, model?: string) {
  return postJson<RemoteConnectionStatus>('/api/openrouter/status', { apiKey, model });
}

export async function streamRemoteChatCompletion(
  message: string,
  sessionId: string,
  onChunk: (chunk: string) => void,
  transformedQuery?: string
) {
  const response = await fetch(`${getApiBase()}/api/chat/remote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId, transformedQuery })
  });

  if (!response.ok || !response.body) {
    const fallback = await response.text().catch(() => '');
    throw new Error(fallback || 'Failed to stream from OpenRouter');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    if (chunk) {
      fullText += chunk;
      onChunk(chunk);
    }
  }

  return fullText;
}

export function fetchMemoryStatus() {
  return getJson<MemoryStatus>('/api/memory/status');
}

export function fetchMemoryBlocks() {
  return getJson<MemoryBlock[]>('/api/memory/blocks');
}

export function createMemoryBlock(payload: { title?: string; content: string; tags?: string[] }) {
  return postJson<MemoryBlock>('/api/memory/blocks', payload);
}

export function fetchMemoryBlock(id: string) {
  return getJson<MemoryBlock>(`/api/memory/blocks/${id}`);
}

export function updateMemoryBlock(id: string, payload: MemoryBlockUpdate) {
  return fetch(`${getApiBase()}/api/memory/blocks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then((response) => {
    if (!response.ok) {
      throw new Error('Unable to update memory block');
    }
    return response.json();
  });
}

export function deleteMemoryBlock(id: string) {
  return fetch(`${getApiBase()}/api/memory/blocks/${id}`, { method: 'DELETE' }).then((response) => {
    if (!response.ok) {
      throw new Error('Unable to delete memory block');
    }
    return response.json();
  });
}

export async function exportMemoryBlock(id: string) {
  const response = await fetch(`${getApiBase()}/api/memory/blocks/${id}/export`);
  if (!response.ok) {
    throw new Error('Unable to export memory block');
  }
  return response.blob();
}

export async function importMemoryDocument(formData: FormData) {
  const response = await fetch(`${getApiBase()}/api/memory/import`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw new Error('Unable to import memory document');
  }

  return response.json() as Promise<MemoryBlock>;
}

export function fetchEmuMounts() {
  return getJson<EmuMount[]>('/api/emus');
}

export async function downloadEmuArchive(id: string) {
  const response = await fetch(`${getApiBase()}/api/emus/${id}/download`);
  if (!response.ok) {
    throw new Error('Unable to download EMU archive');
  }
  return response.blob();
}

export async function uploadEmuArchive(formData: FormData) {
  const response = await fetch(`${getApiBase()}/api/emus/upload`, { method: 'POST', body: formData });
  if (!response.ok) {
    throw new Error('Unable to upload EMU archive');
  }

  return response.json() as Promise<EmuMount>;
}

export async function chunkUpload(formData: FormData) {
  const response = await fetch(`${getApiBase()}/api/ingest/upload`, { method: 'POST', body: formData });
  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch (error) {
    // ignore parse failures and fall back to generic message
  }

  if (!response.ok) {
    const message = typeof payload === 'object' && payload && 'error' in payload ? (payload as { error?: string }).error : null;
    throw new Error(message || 'Unable to chunk upload');
  }

  return payload as UploadChunkArtifacts;
}

export async function fetchModelStatus() {
  const response = await fetch(`${getApiBase()}/api/model`);
  if (!response.ok) {
    throw new Error('Unable to load model status');
  }
  return response.json();
}

export async function createGenerationJob(payload: {
  queries: string[];
  model?: string;
  apiKey?: string;
  prompt?: string;
}): Promise<QueryGenerationJob> {
  const response = await fetch(`${getApiBase()}/api/openrouter/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = typeof body?.error === 'string' ? body.error : 'Unable to start OpenRouter job';
    throw new Error(error);
  }

  return response.json();
}

export async function listGenerationJobs(): Promise<QueryGenerationJob[]> {
  return getJson<QueryGenerationJob[]>('/api/openrouter/jobs');
}

export async function fetchGenerationJob(id: string): Promise<QueryGenerationJob> {
  return getJson<QueryGenerationJob>(`/api/openrouter/jobs/${id}`);
}

export function startEmuBuild(payload: {
  manifestPath: string;
  name?: string;
  trainedBy?: string;
  queryPrompts?: string[];
  signArtifacts?: boolean;
}): Promise<EmuBuildJob> {
  return postJson<EmuBuildJob>('/api/emu/build', payload);
}

export function fetchEmuBuild(id: string): Promise<EmuBuildJob> {
  return getJson<EmuBuildJob>(`/api/emu/build/${id}`);
}

export function listEmuBuilds(): Promise<EmuBuildJob[]> {
  return getJson<EmuBuildJob[]>('/api/emu/build');
}

export function streamEmuBuild(id: string, onUpdate: (job: EmuBuildJob) => void) {
  const source = new EventSource(`${getApiBase()}/api/emu/build/${id}/stream`);

  source.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data) as EmuBuildJob;
      onUpdate(parsed);
    } catch (error) {
      console.warn('Unable to parse EMU build event', error);
    }
  };

  source.onerror = () => {
    source.close();
  };

  return source;
}

export async function downloadEmuBuild(id: string) {
  const response = await fetch(`${getApiBase()}/api/emu/build/${id}/download`);
  if (!response.ok) {
    throw new Error('Unable to download EMU build');
  }

  return response.blob();
}

export function fetchEmuBuildMetadata(id: string): Promise<EmuBuildMetadata> {
  return getJson<EmuBuildMetadata>(`/api/emu/build/${id}/metadata`);
}

export function fetchSessionEmus(sessionId: string) { return getJson<EmuMount[]>(`/api/emus?sessionId=${encodeURIComponent(sessionId)}`); }
export function setSessionEmu(sessionId: string,id:string,mounted:boolean) { return postJson<EmuMount[]>('/api/emus/session',{sessionId,id,mounted}); }
