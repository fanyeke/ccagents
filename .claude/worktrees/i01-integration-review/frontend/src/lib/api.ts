const BASE_URL = '/api'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (res.status === 503) {
    return { success: false, error: '服务暂不可用' }
  }

  if (res.status === 401) {
    sessionStorage.removeItem('admin_token')
    window.location.href = '/admin'
    return { success: false, error: '登录已过期，请重新登录' }
  }

  const body = await res.json()
  return body as ApiResponse<T>
}

export interface Feedback {
  id: string
  nickname: string | null
  title: string
  content: string
  status: 'open' | 'resolved'
  createdAt: string
}

export interface FeedbackMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export function submitFeedback(nickname: string, title: string, content: string) {
  return request<Feedback>('/feedback', {
    method: 'POST',
    body: JSON.stringify({
      nickname: nickname || null,
      title,
      content,
    }),
  })
}

export function adminLogin(password: string) {
  return request<{ token: string }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function listFeedback(page: number, limit: number, token: string) {
  return request<Feedback[]>(
    `/admin/feedback?page=${page}&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )
}

export function resolveFeedback(id: string, token: string) {
  return request<Feedback>(`/admin/feedback/${id}/resolve`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
