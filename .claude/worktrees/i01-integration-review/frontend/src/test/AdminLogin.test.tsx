import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminLogin from '../pages/AdminLogin'

const mockFetch = vi.fn()
globalThis.fetch = mockFetch

function renderLogin() {
  return render(
    <MemoryRouter>
      <AdminLogin />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mockFetch.mockReset()
  sessionStorage.clear()
})

describe('AdminLogin', () => {
  it('renders password input field and login button', () => {
    renderLogin()

    expect(screen.getByPlaceholderText('请输入管理员密码')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /登录/i })).toBeInTheDocument()
  })

  it('calls login API and stores token on successful login', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      status: 200,
      json: async () => ({ success: true, data: { token: 'jwt-token-123' } }),
    })

    renderLogin()

    await user.type(
      screen.getByPlaceholderText('请输入管理员密码'),
      'correct-password',
    )
    await user.click(screen.getByRole('button', { name: /登录/i }))

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/login',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ password: 'correct-password' }),
        }),
      )
    })

    expect(sessionStorage.getItem('admin_token')).toBe('jwt-token-123')
  })

  it('shows error message on wrong password', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      status: 401,
      json: async () => ({ success: false, error: '密码错误' }),
    })

    renderLogin()

    await user.type(
      screen.getByPlaceholderText('请输入管理员密码'),
      'wrong-password',
    )
    await user.click(screen.getByRole('button', { name: /登录/i }))

    await waitFor(() => {
      expect(screen.getByText('登录已过期，请重新登录')).toBeInTheDocument()
    })
  })

  it('shows error when password is empty on submit', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: /登录/i }))

    expect(screen.getByText('请输入密码')).toBeInTheDocument()
  })
})
