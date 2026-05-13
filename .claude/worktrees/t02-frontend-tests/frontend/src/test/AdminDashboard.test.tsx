import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminDashboard from '../pages/AdminDashboard'

const mockFetch = vi.fn()
globalThis.fetch = mockFetch

function createFeedback(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    nickname: 'Tester',
    title: `Feedback ${id}`,
    content: `Content for feedback ${id}`,
    status: 'open' as const,
    createdAt: '2025-06-01T10:00:00Z',
    ...overrides,
  }
}

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AdminDashboard />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mockFetch.mockReset()
  sessionStorage.clear()
})

describe('AdminDashboard', () => {
  it('renders feedback list with correct items', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = [
      createFeedback('1', { title: 'Bug Report' }),
      createFeedback('2', { title: 'Feature Request' }),
    ]

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Bug Report')).toBeInTheDocument()
    })
    expect(screen.getByText('Feature Request')).toBeInTheDocument()
  })

  it('shows pagination controls', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = Array.from({ length: 10 }, (_, i) =>
      createFeedback(String(i + 1)),
    )

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 25, page: 1, limit: 10, totalPages: 3 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText(/第 1 页 \/ 共 3 页/)).toBeInTheDocument()
    })

    expect(screen.getByText('上一页')).toBeInTheDocument()
    expect(screen.getByText('下一页')).toBeInTheDocument()
    expect(screen.getByText(/共 25 条/)).toBeInTheDocument()
  })

  it('shows empty state when no feedback', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('暂无反馈')).toBeInTheDocument()
    })
  })

  it('shows error state when API fails', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    mockFetch.mockResolvedValueOnce({
      status: 500,
      json: async () => ({ success: false, error: '加载失败' }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('加载失败')).toBeInTheDocument()
    })

    expect(screen.getByText('重试')).toBeInTheDocument()
  })

  it('does not render unsafe content as HTML (XSS)', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const xssFeedback = createFeedback('xss1', {
      title: '<img src=x onerror="alert(1)">',
      content: '<script>alert("xss")</script>',
      nickname: '<b>bold</b>',
    })

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: [xssFeedback],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    const { container } = renderDashboard()

    await waitFor(() => {
      expect(screen.getByText(/onerror/)).toBeInTheDocument()
    })

    expect(container.innerHTML).not.toContain('<img')
    expect(container.innerHTML).not.toContain('<script>')
    expect(container.innerHTML).not.toContain('<b>bold</b>')
  })

  it('shows resolved badge for resolved feedback', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = [
      createFeedback('1', { status: 'resolved', title: 'Fixed Bug' }),
      createFeedback('2', { status: 'open', title: 'New Issue' }),
    ]

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('已解决')).toBeInTheDocument()
    })
    expect(screen.getByText('待解决')).toBeInTheDocument()
  })

  it('handles resolve button click successfully', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = [createFeedback('fb-1', { title: 'To Resolve' })]
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('标记已解决')).toBeInTheDocument()
    })

    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: { id: 'fb-1', status: 'resolved' },
      }),
    })

    const user = userEvent.setup()
    await user.click(screen.getByText('标记已解决'))

    await waitFor(() => {
      expect(screen.getByText('已解决')).toBeInTheDocument()
    })
  })

  it('shows loading state on initial render', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    let resolvePromise: (v: unknown) => void
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    mockFetch.mockReturnValueOnce(promise)

    renderDashboard()

    expect(screen.getByText('加载中...')).toBeInTheDocument()

    resolvePromise!({
      status: 200,
      json: async () => ({
        success: true,
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      }),
    })

    await waitFor(() => {
      expect(screen.getByText('暂无反馈')).toBeInTheDocument()
    })
  })

  it('clears token and redirects on logout', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = [createFeedback('1', { title: 'Logout Test' })]
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Logout Test')).toBeInTheDocument()
    })

    const user = userEvent.setup()
    await user.click(screen.getByText('退出登录'))

    expect(sessionStorage.getItem('admin_token')).toBeNull()
  })

  it('shows error when resolve API fails', async () => {
    sessionStorage.setItem('admin_token', 'test-token')

    const items = [createFeedback('fb-err', { title: 'Resolve Error' })]
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({
        success: true,
        data: items,
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      }),
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('标记已解决')).toBeInTheDocument()
    })

    mockFetch.mockResolvedValueOnce({
      status: 409,
      json: async () => ({ success: false, error: '操作失败' }),
    })

    const user = userEvent.setup()
    await user.click(screen.getByText('标记已解决'))

    await waitFor(() => {
      expect(screen.getByText('操作失败')).toBeInTheDocument()
    })
  })
})
