import { describe, it, expect, beforeEach, vi } from 'vitest'
import { submitFeedback, adminLogin, listFeedback, resolveFeedback } from '../lib/api'

const mockFetch = vi.fn()
globalThis.fetch = mockFetch

beforeEach(() => {
  mockFetch.mockReset()
})

describe('submitFeedback', () => {
  it('sends POST request with correct body and no auth header', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 201,
      json: async () => ({ success: true, data: { id: '1' } }),
    })

    const res = await submitFeedback('TestUser', 'Test Title', 'Test Content')

    expect(mockFetch).toHaveBeenCalledTimes(1)
    const [url, options] = mockFetch.mock.calls[0]
    expect(url).toBe('/api/feedback')
    expect(options.method).toBe('POST')
    expect(options.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(JSON.parse(options.body as string)).toEqual({
      nickname: 'TestUser',
      title: 'Test Title',
      content: 'Test Content',
    })
    expect(res.success).toBe(true)
  })

  it('sends null for empty nickname', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 201,
      json: async () => ({ success: true, data: { id: '2' } }),
    })

    await submitFeedback('', 'Title', 'Content')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string)
    expect(body.nickname).toBeNull()
  })

  it('does not send Authorization header', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 201,
      json: async () => ({ success: true, data: { id: '3' } }),
    })

    await submitFeedback('U', 'T', 'C')

    const options = mockFetch.mock.calls[0][1]
    expect(options.headers).not.toHaveProperty('Authorization')
  })
})

describe('adminLogin', () => {
  it('sends POST with password and returns token', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({ success: true, data: { token: 'jwt-token' } }),
    })

    const res = await adminLogin('admin123')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/admin/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ password: 'admin123' }),
      }),
    )
    expect(res.success).toBe(true)
    expect(res.data?.token).toBe('jwt-token')
  })
})

describe('listFeedback', () => {
  it('sends page and limit query params with auth header', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: [],
        meta: { total: 0, page: 2, limit: 10, totalPages: 0 },
      }),
    })

    await listFeedback(2, 10, 'test-token')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/admin/feedback?page=2&limit=10',
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-token' },
      }),
    )
  })
})

describe('resolveFeedback', () => {
  it('sends PATCH request with auth header', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({ success: true, data: { id: 'fb-1', status: 'resolved' } }),
    })

    await resolveFeedback('fb-1', 'test-token')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/admin/feedback/fb-1/resolve',
      expect.objectContaining({
        method: 'PATCH',
        headers: { Authorization: 'Bearer test-token' },
      }),
    )
  })
})

describe('503 error handling', () => {
  it('returns graceful error message on 503', async () => {
    mockFetch.mockResolvedValueOnce({
      status: 503,
      json: async () => ({}),
    })

    const res = await submitFeedback('U', 'T', 'C')

    expect(res.success).toBe(false)
    expect(res.error).toBe('服务暂不可用')
  })
})
