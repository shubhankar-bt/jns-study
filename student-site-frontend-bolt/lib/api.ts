const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080';
// ======================================================
// API RESPONSE
// ======================================================
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
  timestamp: string;
};
// ======================================================
// CUSTOM API ERROR
// ======================================================
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    // Preserve instanceof checks when targeting ES5.
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
// ======================================================
// DATA TYPES
// ======================================================
export type Category = {
  id: number;
  name: string;
  slug: string;
};
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type Post = {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  category: Category;
};
export type Attachment = {
  id: number;
  postId: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
};
export type PageResponse<T> = {
  content: T[];
  empty: boolean;
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  size: number;
  totalElements: number;
  totalPages: number;
};
export type LoginRequest = {
  email: string;
  password: string;
};
export type UserProfile = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
};
// ======================================================
// CLIENT-SIDE SESSION STATE
// ======================================================
// Shared by concurrent requests within the browser tab.
let refreshPromise: Promise<void> | null = null;
// Tracks successful session refresh operations.
let sessionGeneration = 0;
// Tracks login/logout boundaries.
let authEpoch = 0;
// Prevents automatic refresh during login or logout.
let authTransitionInProgress = false;
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}
// ======================================================
// CORE API UTILITIES
// ======================================================
async function parseResponse<T>(
  response: Response,
): Promise<ApiResponse<T>> {
  let body: ApiResponse<T>;
  try {
    body = await response.json();
  } catch {
    throw new ApiError(
      response.status,
      response.ok
        ? 'Invalid response received from the server.'
        : `Request failed with status ${response.status}.`,
    );
  }
  if (!response.ok || !body?.success) {
    throw new ApiError(
      response.status,
      body?.message || 'API request failed.',
      body?.errors,
    );
  }
  return body;
}
/**
 * Executes a raw HTTP request.
 *
 * This method never performs automatic token refresh.
 */
async function fetchApi(
  path: string,
  options: RequestInit,
): Promise<Response> {
  // Bound both the response headers and body download. Buffering is
  // appropriate for these JSON endpoints, not for streaming downloads.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      signal: controller.signal,
    });
    await response.clone().arrayBuffer();
    return response;
  } catch {
    throw new ApiError(
      0,
      controller.signal.aborted
        ? 'The server request timed out. Please try again.'
        : 'Unable to connect to the server. Please try again.',
    );
  } finally {
    clearTimeout(timeout);
  }
}

// ======================================================
// CSRF PROTECTION
// ======================================================
const CSRF_ENDPOINT = '/api/v1/auth/csrf';
const CSRF_HEADER = 'X-XSRF-TOKEN';

/**
 * Retrieve the masked token from the dedicated JSON endpoint.
 * The raw cookie remains HttpOnly. Never invoke automatic refresh here.
 */
async function fetchCsrfToken(): Promise<string> {
  const response = await fetchApi(CSRF_ENDPOINT, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new ApiError(response.status, 'Unable to obtain CSRF token.');
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiError(response.status, 'Invalid CSRF response.');
  }
  const token = body as { headerName?: unknown; token?: unknown } | null;
  if (token?.headerName !== CSRF_HEADER ||
      typeof token.token !== 'string' || !token.token.trim()) {
    throw new ApiError(response.status, 'Invalid CSRF token response.');
  }
  return token.token;
}

/**
 * Prepare and send a request with CSRF protection when required.
 * Callers of authentication mutations already hold the auth lock.
 * Do not acquire that lock again here (Web Locks are not reentrant).
 * No automatic 403 or network-error retries are performed.
 */
async function fetchWithCsrf(
  path: string,
  options: RequestInit,
  beforeSend?: () => void,
): Promise<Response> {
  const method = (options.method ?? 'GET').toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    beforeSend?.();
    return fetchApi(path, options);
  }
  if (!isBrowser()) {
    throw new ApiError(400, 'Protected mutations require a browser context.');
  }
  const token = await fetchCsrfToken();
  const headers = new Headers(options.headers);
  headers.set(CSRF_HEADER, token);
  beforeSend?.();
  return fetchApi(path, { ...options, headers });
}

// Coordinate cookie-changing operations across same-origin browser tabs.
const AUTH_LOCK_NAME = 'jns-study-auth-v1';

async function withAuthLock<T>(operation: () => Promise<T>): Promise<T> {
  if (!isBrowser() || !navigator.locks) {
    // Older browsers retain single-tab protection only.
    return operation();
  }
  return navigator.locks.request(AUTH_LOCK_NAME, { mode: 'exclusive' }, operation);
}

// ======================================================
// SESSION REFRESH
// ======================================================
/**
 * Refreshes the current session.
 *
 * Concurrent callers share the same refresh promise.
 * Authentication tokens remain inside HttpOnly cookies.
 */
function refreshSession(): Promise<void> {
  if (!isBrowser() || authTransitionInProgress) {
    return Promise.reject(
      new ApiError(401, 'Authentication required.'),
    );
  }
  if (refreshPromise) {
    return refreshPromise;
  }
  const refreshEpoch = authEpoch;
  refreshPromise = withAuthLock(async () => {
    if (refreshEpoch !== authEpoch || authTransitionInProgress) {
      throw new ApiError(401, 'Authentication session has changed.');
    }
    // Another tab may have refreshed the shared cookies while we waited.
    // Probe a read-only endpoint; never replay a mutation for this check.
    if (navigator.locks) {
      const probe = await fetchApi('/api/v1/users/me', { method: 'GET', cache: 'no-store' });
      if (probe.status !== 401) {
        await parseResponse<UserProfile>(probe);
        sessionGeneration += 1;
        return;
      }
    }
    if (refreshEpoch !== authEpoch || authTransitionInProgress) {
      throw new ApiError(401, 'Authentication session has changed.');
    }
    const response = await fetchWithCsrf(
      '/api/v1/auth/refresh',
      {
        method: 'POST',
        cache: 'no-store',
      },
      () => {
        if (refreshEpoch !== authEpoch || authTransitionInProgress) {
          throw new ApiError(401, 'Authentication session has changed.');
        }
      },
    );
    await parseResponse<void>(response);
    if (refreshEpoch !== authEpoch) {
      throw new ApiError(
        401,
        'Authentication session has changed.',
      );
    }
    sessionGeneration += 1;
  }).finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}
/**
 * Waits for an existing refresh operation before
 * performing an explicit login or logout.
 */
async function waitForPendingRefresh(): Promise<void> {
  if (!refreshPromise) {
    return;
  }
  try {
    await refreshPromise;
  } catch {
    // Login or logout must still proceed when
    // the previous refresh attempt has failed.
  }
}
// ======================================================
// AUTHENTICATED REQUEST HANDLING
// ======================================================
/**
 * Executes a protected API request.
 *
 * On HTTP 401:
 * 1. Refresh the session if necessary.
 * 2. Retry the original request exactly once.
 *
 * Automatic refresh is restricted to browser requests.
 */
async function fetchAuthenticatedApi(
  path: string,
  options: RequestInit,
): Promise<Response> {
  if (!isBrowser()) {
    return fetchWithCsrf(path, options);
  }
  if (authTransitionInProgress) {
    throw new ApiError(
      401,
      'Authentication session is changing.',
    );
  }
  const requestEpoch = authEpoch;
  const requestGeneration = sessionGeneration;
  const send = () => {
    const checkEpoch = () => {
      if (requestEpoch !== authEpoch || authTransitionInProgress) {
        throw new ApiError(401, 'Authentication session has changed.');
      }
    };
    const method = (options.method ?? 'GET').toUpperCase();
    if (['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
      return fetchWithCsrf(path, options, checkEpoch);
    }
    return withAuthLock(() => {
      checkEpoch();
      return fetchWithCsrf(path, options, checkEpoch);
    });
  };
  const response = await send();
  // Prevent responses from a previous authentication
  // session from being used after login or logout.
  if (
    requestEpoch !== authEpoch ||
    authTransitionInProgress
  ) {
    throw new ApiError(
      401,
      'Authentication session has changed.',
    );
  }
  // Refresh only for HTTP 401.
  // Other errors must retain their original status.
  if (response.status !== 401) {
    return response;
  }
  // Another request may already have refreshed
  // the session while this request was in progress.
  if (requestGeneration === sessionGeneration) {
    await refreshSession();
  }
  if (
    requestEpoch !== authEpoch ||
    authTransitionInProgress
  ) {
    throw new ApiError(
      401,
      'Authentication session has changed.',
    );
  }
  // Retry exactly once using the newly issued cookies.
  const retryResponse = await send();
  if (
    requestEpoch !== authEpoch ||
    authTransitionInProgress
  ) {
    throw new ApiError(
      401,
      'Authentication session has changed.',
    );
  }
  return retryResponse;
}
// ======================================================
// REQUEST HELPERS
// ======================================================
async function request<T>(
  path: string,
  authenticated = false,
): Promise<T> {
  const options: RequestInit = {
    method: 'GET',
    cache: 'no-store',
  };
  const response = authenticated
    ? await fetchAuthenticatedApi(path, options)
    : await fetchApi(path, options);
  const body = await parseResponse<T>(response);
  return body.data as T;
}
async function postRequest<TRequest, TResponse>(
  path: string,
  payload?: TRequest,
): Promise<ApiResponse<TResponse>> {
  const response = await fetchWithCsrf(path, {
    method: 'POST',
    cache: 'no-store',
    headers:
      payload !== undefined
        ? {
            'Content-Type': 'application/json',
          }
        : undefined,
    ...(payload !== undefined && {
      body: JSON.stringify(payload),
    }),
  });
  return parseResponse<TResponse>(response);
}
// ======================================================
// AUTHENTICATION APIs
// ======================================================
export async function login(
  payload: LoginRequest,
): Promise<ApiResponse<void>> {
  if (!isBrowser()) {
    throw new Error('Login requires a browser context.');
  }
  if (authTransitionInProgress) {
    throw new ApiError(
      409,
      'Another authentication operation is in progress.',
    );
  }
  authTransitionInProgress = true;
  authEpoch += 1;
  try {
    await waitForPendingRefresh();
    const response = await withAuthLock(() => postRequest<LoginRequest, void>(
      '/api/v1/auth/login',
      payload,
    ));
    sessionGeneration += 1;
    return response;
  } finally {
    authTransitionInProgress = false;
  }
}
export async function logout(): Promise<void> {
  if (!isBrowser()) {
    throw new Error('Logout requires a browser context.');
  }
  if (authTransitionInProgress) {
    throw new ApiError(
      409,
      'Another authentication operation is in progress.',
    );
  }
  authTransitionInProgress = true;
  authEpoch += 1;
  try {
    // Allow any pending refresh to finish before logout,
    // ensuring the browser sends the latest refresh cookie.
    await waitForPendingRefresh();
    await withAuthLock(() => postRequest<void, void>(
      '/api/v1/auth/logout',
      undefined,
    ));
    sessionGeneration += 1;
  } finally {
    authTransitionInProgress = false;
  }
}
// ======================================================
// USER APIs
// ======================================================
export async function getCurrentUser(): Promise<UserProfile> {
  return request<UserProfile>(
    '/api/v1/users/me',
    true,
  );
}
// ======================================================
// CATEGORY APIs
// ======================================================
export async function getCategories(): Promise<Category[]> {
  return request<Category[]>('/api/v1/categories');
}
// ======================================================
// POST APIs
// ======================================================
export async function getPosts(): Promise<PageResponse<Post>> {
  return request<PageResponse<Post>>('/api/v1/posts');
}
// ======================================================
// ATTACHMENT APIs
// ======================================================
export async function getAttachmentsByPostId(
  postId: number,
): Promise<Attachment[]> {
  return request<Attachment[]>(
    `/api/v1/attachments/post/${postId}`,
  );
}

export async function adminGet<T>(path:string):Promise<T>{return request<T>('/api/v1/admin/'+path,true);}
export async function mutate<T>(path:string,method:string,payload?:unknown):Promise<T>{
 const response=await fetchAuthenticatedApi('/api/v1/'+path,{method,headers:payload===undefined?undefined:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});
 return (await parseResponse<T>(response)).data as T;
}
export async function uploadPdf(postId:number,file:File,replaceId?:number){
 const body=new FormData();body.append('postId',String(postId));body.append('file',file);if(replaceId!==undefined)body.append('replaceId',String(replaceId));
 const response=await fetchAuthenticatedApi('/api/v1/attachments/upload',{method:'POST',body});
 return (await parseResponse<Attachment>(response)).data as Attachment;
}
export async function register(payload:{email:string;password:string;firstName:string;lastName:string}){return postRequest<typeof payload,void>('/api/v1/auth/register',payload);}
export async function getPost(slug:string){return request<Post>('/api/v1/posts/'+encodeURIComponent(slug));}
export async function getAllPosts(){const first=await request<PageResponse<Post>>('/api/v1/posts?page=0&size=50');const result=[...first.content];for(let i=1;i<first.totalPages;i++){result.push(...(await request<PageResponse<Post>>('/api/v1/posts?page='+i+'&size=50')).content);}return result;}
export async function getAdminPosts(){const first=await adminGet<PageResponse<Post>>('posts?page=0');const result=[...first.content];for(let i=1;i<first.totalPages;i++)result.push(...(await adminGet<PageResponse<Post>>('posts?page='+i)).content);return result;}

/** Server-filtered public listing. No full-library request for each search. */
export async function findPosts(options: {page?: number; size?: number; category?: string; q?: string} = {}): Promise<PageResponse<Post>> {
  const params = new URLSearchParams({page: String(options.page ?? 0), size: String(options.size ?? 12)});
  if (options.category) params.set('category', options.category);
  if (options.q?.trim()) params.set('q', options.q.trim());
  return request<PageResponse<Post>>('/api/v1/posts?' + params.toString());
}
export async function getSavedPosts(): Promise<Post[]> {
  return request<Post[]>('/api/v1/saved-posts', true);
}
export async function isPostSaved(postId: number): Promise<boolean> {
  const result = await request<{saved: boolean}>('/api/v1/saved-posts/' + postId, true);
  return result.saved;
}
export async function setPostSaved(postId: number, saved: boolean): Promise<boolean> {
  const response = await fetchAuthenticatedApi('/api/v1/saved-posts/' + postId, {method: saved ? 'PUT' : 'DELETE'});
  return (await parseResponse<{saved: boolean}>(response)).data?.saved ?? false;
}

export type StudyMaterial = {post: Post; attachment: Attachment};
export async function findStudyMaterials(options: {page?:number;size?:number;category?:string;q?:string} = {}): Promise<PageResponse<StudyMaterial>> {
 const params=new URLSearchParams({page:String(options.page??0),size:String(options.size??12)});
 if(options.category) params.set('category',options.category);
 if(options.q) params.set('q',options.q);
 return request<PageResponse<StudyMaterial>>('/api/v1/attachments/materials?'+params.toString());
}

export async function requestPasswordReset(email:string){return postRequest<{email:string},void>('/api/v1/auth/forgot-password',{email});}
export async function resetPassword(token:string,password:string){return postRequest<{token:string;password:string},void>('/api/v1/auth/reset-password',{token,password});}

export async function confirmEmail(token:string){return postRequest<{token:string},string>('/api/v1/auth/verify-email',{token});}
