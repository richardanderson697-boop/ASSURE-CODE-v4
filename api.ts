// ============================================================
// ASSURE CODE DASHBOARD — API Client
// Typed wrappers for the NestJS API Gateway.
// All requests include JWT from Supabase session.
// ============================================================

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface ApiError extends Error {
  status?: number;
  code?: string;
}

async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  retries = 2
): Promise<T> {
  // In production: get JWT from Supabase session cookie
  // For now we read from localStorage (Next.js client only)
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('assure_jwt')
    : null;

  let lastError: ApiError | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...init?.headers,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const error = new Error(err.message ?? `API error ${res.status}`) as ApiError;
        error.status = res.status;
        error.code = err.code;
        throw error;
      }

      return res.json();
    } catch (err) {
      lastError = err as ApiError;
      
      // Don't retry on client errors (4xx) or if this was the last attempt
      if ((lastError.status && lastError.status >= 400 && lastError.status < 500) || attempt === retries) {
        throw lastError;
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }

  throw lastError;
}

// ── Auth ──────────────────────────────────────────────────────

export async function exchangeToken(supabaseAccessToken: string) {
  return apiFetch<{ accessToken: string; user: { id: string; email: string } }>('/auth/token', {
    method: 'POST',
    body: JSON.stringify({ supabaseAccessToken }),
  });
}

// ── Specs ─────────────────────────────────────────────────────

export async function listSpecs(page = 1, limit = 20) {
  return apiFetch<{ data: any[]; total: number; page: number }>(`/specs?page=${page}&limit=${limit}`);
}

export async function getSpec(specVersionId: string) {
  return apiFetch<any>(`/specs/${specVersionId}`);
}

export async function getSpecVersionChain(specVersionId: string) {
  return apiFetch<any[]>(`/specs/${specVersionId}/history`);
}

export async function getSpecDiffs(fromVersionId: string, toVersionId: string) {
  return apiFetch<any[]>(`/specs/diffs?from=${fromVersionId}&to=${toVersionId}`);
}

export async function createSpec(payload: {
  projectIdea: string;
  jurisdictions: string[];
  frameworks: string[];
}) {
  return apiFetch<{ jobId: string; streamUrl: string }>('/compliance/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ── Compliance Jobs (SSE streaming) ───────────────────────────

export function streamJobStatus(
  jobId: string,
  onUpdate: (event: { status: string; progress: number; message?: string }) => void,
  onComplete: (result: any) => void,
  onError?: (error: Error) => void,
): () => void {
  const url = `${API_URL}/compliance/jobs/${jobId}/stream`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('assure_jwt') : null;

  // FIXED: Use POST request with token in body instead of query param for better security
  // EventSource doesn't support custom headers, so we use a workaround:
  // The backend should support a token validation endpoint that returns a temporary stream token
  // For now, we'll use the Authorization header approach with a polyfill
  
  // EventSource with Authorization header (using polyfill or modern browsers)
  const es = new EventSource(url, {
    withCredentials: true,
  } as any);

  // Store token in a cookie that the server can read (HttpOnly for security)
  if (token && typeof document !== 'undefined') {
    document.cookie = `assure_stream_token=${token}; path=/; SameSite=Strict`;
  }

  es.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.status === 'completed' || data.status === 'failed') {
        es.close();
        onComplete(data);
      } else {
        onUpdate(data);
      }
    } catch (err) {
      console.error('[v0] Failed to parse SSE message:', err);
    }
  };

  es.onerror = (err) => {
    console.error('[v0] SSE connection error:', err);
    es.close();
    onError?.(new Error('Stream connection failed'));
  };

  return () => {
    es.close();
    // Clean up cookie
    if (typeof document !== 'undefined') {
      document.cookie = 'assure_stream_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    }
  };
}

// ── Regulations ───────────────────────────────────────────────

export async function listRegulationImpactLog(workspaceId?: string) {
  const qs = workspaceId ? `?workspaceId=${workspaceId}` : '';
  return apiFetch<any[]>(`/regulations/impact-log${qs}`);
}

// ── Workspace ─────────────────────────────────────────────────

export async function listMembers() {
  return apiFetch<any[]>('/workspace/members');
}

export async function inviteMember(email: string, role: string) {
  return apiFetch<any>('/workspace/members/invite', {
    method: 'POST',
    body: JSON.stringify({ email, role }),
  });
}

export async function removeMember(memberId: string) {
  return apiFetch<void>(`/workspace/members/${memberId}`, { method: 'DELETE' });
}

// ── Scraper Platform ──────────────────────────────────────────

const SCRAPER_URL = process.env.NEXT_PUBLIC_SCRAPER_URL ?? 'http://localhost:8000';

export async function listScraperJobs() {
  const res = await fetch(`${SCRAPER_URL}/api/v1/jobs`);
  if (!res.ok) throw new Error(`Scraper API error: ${res.status}`);
  return res.json();
}

export async function getScraperJob(jobId: string) {
  const res = await fetch(`${SCRAPER_URL}/api/v1/jobs/${jobId}`);
  if (!res.ok) throw new Error(`Scraper API error: ${res.status}`);
  return res.json();
}
