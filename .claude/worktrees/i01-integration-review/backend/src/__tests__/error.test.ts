import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AppError, errorMiddleware } from '../middleware/error.js'
import { ZodError } from 'zod'
import { Request, Response } from 'express'

function createMocks() {
  const req = {} as Request
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response
  const next = vi.fn()
  return { req, res, next }
}

describe('AppError', () => {
  it('creates an error with status code and message', () => {
    const err = new AppError(404, 'Not Found')
    expect(err.statusCode).toBe(404)
    expect(err.message).toBe('Not Found')
    expect(err.name).toBe('AppError')
    expect(err).toBeInstanceOf(Error)
  })
})

describe('errorMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('handles AppError with correct status code', () => {
    const { req, res, next } = createMocks()
    const err = new AppError(409, '反馈已解决')

    errorMiddleware(err, req, res, next)

    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith({ success: false, error: '反馈已解决' })
    expect(next).not.toHaveBeenCalled()
  })

  it('handles ZodError with 400 status', () => {
    const { req, res, next } = createMocks()
    const zodErr = new ZodError([
      { path: ['title'], message: '标题不能为空', code: 'too_small', minimum: 1, type: 'string', inclusive: true, exact: false },
    ])

    errorMiddleware(zodErr, req, res, next)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'title: 标题不能为空',
    })
    expect(next).not.toHaveBeenCalled()
  })

  it('handles generic Error with 500 status', () => {
    const { req, res, next } = createMocks()
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const err = new Error('Something went wrong')

    errorMiddleware(err, req, res, next)

    expect(console.error).toHaveBeenCalledWith('Unhandled error:', err)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({ success: false, error: '服务器内部错误' })
    expect(next).not.toHaveBeenCalled()

    consoleSpy.mockRestore()
  })
})
