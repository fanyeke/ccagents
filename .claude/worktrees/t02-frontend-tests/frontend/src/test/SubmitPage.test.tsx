import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SubmitPage from '../pages/SubmitPage'

const mockFetch = vi.fn()
globalThis.fetch = mockFetch

beforeEach(() => {
  mockFetch.mockReset()
})

describe('SubmitPage', () => {
  it('renders all form fields', () => {
    render(<SubmitPage />)

    expect(screen.getByPlaceholderText('你的昵称')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('反馈标题')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('请详细描述你的反馈内容')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /提交反馈/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /提交反馈/i })).toBeInTheDocument()
  })

  it('shows error when title is empty on submit', async () => {
    const user = userEvent.setup()
    render(<SubmitPage />)

    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    expect(screen.getByText('请输入标题')).toBeInTheDocument()
  })

  it('shows error when title exceeds max length', async () => {
    const user = userEvent.setup()
    render(<SubmitPage />)

    fireEvent.change(screen.getByPlaceholderText('反馈标题'), {
      target: { value: 'a'.repeat(201) },
    })
    await user.type(
      screen.getByPlaceholderText('请详细描述你的反馈内容'),
      'Valid content',
    )
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    expect(screen.getByText('标题不能超过200字')).toBeInTheDocument()
  })

  it('shows error when content exceeds max length', async () => {
    const user = userEvent.setup()
    render(<SubmitPage />)

    await user.type(screen.getByPlaceholderText('反馈标题'), 'Valid title')
    fireEvent.change(screen.getByPlaceholderText('请详细描述你的反馈内容'), {
      target: { value: 'a'.repeat(5001) },
    })
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    expect(screen.getByText('反馈内容不能超过5000字')).toBeInTheDocument()
  })

  it('shows error when nickname exceeds max length', async () => {
    const user = userEvent.setup()
    render(<SubmitPage />)

    fireEvent.change(screen.getByPlaceholderText('你的昵称'), {
      target: { value: 'a'.repeat(51) },
    })
    await user.type(screen.getByPlaceholderText('反馈标题'), 'Valid title')
    await user.type(
      screen.getByPlaceholderText('请详细描述你的反馈内容'),
      'Valid content',
    )
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    expect(screen.getByText('昵称不能超过50字')).toBeInTheDocument()
  })

  it('shows error when content is empty on submit', async () => {
    const user = userEvent.setup()
    render(<SubmitPage />)

    await user.type(screen.getByPlaceholderText('反馈标题'), 'Valid title')
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    expect(screen.getByText('请输入反馈内容')).toBeInTheDocument()
  })

  it('allows empty nickname and submits successfully', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      status: 201,
      json: async () => ({ success: true, data: { id: '1' } }),
    })

    render(<SubmitPage />)

    await user.type(screen.getByPlaceholderText('反馈标题'), 'Test Title')
    await user.type(
      screen.getByPlaceholderText('请详细描述你的反馈内容'),
      'Test Content',
    )
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    await waitFor(() => {
      expect(screen.getByText('反馈提交成功！')).toBeInTheDocument()
    })

    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string)
    expect(body.nickname).toBeNull()
  })

  it('shows success message after successful submission', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      status: 201,
      json: async () => ({ success: true, data: { id: '1' } }),
    })

    render(<SubmitPage />)

    await user.type(screen.getByPlaceholderText('你的昵称'), 'Tester')
    await user.type(screen.getByPlaceholderText('反馈标题'), 'Great Idea')
    await user.type(
      screen.getByPlaceholderText('请详细描述你的反馈内容'),
      'This is a great feature suggestion',
    )
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    await waitFor(() => {
      expect(screen.getByText('反馈提交成功！')).toBeInTheDocument()
    })

    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('shows error message when API call fails', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      status: 400,
      json: async () => ({ success: false, error: '提交失败' }),
    })

    render(<SubmitPage />)

    await user.type(screen.getByPlaceholderText('反馈标题'), 'Title')
    await user.type(
      screen.getByPlaceholderText('请详细描述你的反馈内容'),
      'Content',
    )
    await user.click(screen.getByRole('button', { name: /提交反馈/i }))

    await waitFor(() => {
      expect(screen.getByText('提交失败')).toBeInTheDocument()
    })
  })
})
