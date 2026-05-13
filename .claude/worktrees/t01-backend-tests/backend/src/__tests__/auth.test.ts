import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Request, Response, NextFunction } from 'express'

const { mockVerifyToken } = vi.hoisted(() => ({
  mockVerifyToken: vi.fn(),
}))

vi.mock('../lib/jwt.js', () => ({
  verifyToken: mockVerifyToken,
}))

import { authMiddleware, AuthRequest } from '../middleware/auth.js'

function createMocks() {
  const req = { headers: {}, user: undefined } as AuthRequest
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response
  const next = vi.fn() as NextFunction
  return { req, res, next }
}

describe('authMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('passes on valid token', () => {
    const { req, res, next } = createMocks()
    req.headers = { authorization: 'Bearer valid-token' }
    mockVerifyToken.mockReturnValue({ role: 'admin' })

    authMiddleware(req, res, next)

    expect(mockVerifyToken).toHaveBeenCalledWith('valid-token')
    expect(req.user).toEqual({ role: 'admin' })
    expect(next).toHaveBeenCalledTimes(1)
    expect(res.status).not.toHaveBeenCalled()
  })

  it('returns 401 when token is expired', () => {
    const { req, res, next } = createMocks()
    req.headers = { authorization: 'Bearer expired-token' }
    mockVerifyToken.mockImplementation(() => {
      throw new Error('jwt expired')
    })

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, error: '未授权访问' })
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 401 when Authorization header is missing', () => {
    const { req, res, next } = createMocks()
    req.headers = {}

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, error: '未授权访问' })
    expect(next).not.toHaveBeenCalled()
  })

  it('returns 401 when token format is invalid', () => {
    const { req, res, next } = createMocks()
    req.headers = { authorization: 'InvalidFormat token' }

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, error: '未授权访问' })
    expect(next).not.toHaveBeenCalled()
  })
})
