import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    feedback: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}))

vi.mock('../lib/prisma.js', () => ({ default: mockPrisma }))

import { AppError } from '../middleware/error.js'
import { signToken } from '../lib/jwt.js'
import supertest from 'supertest'
import app from '../app.js'

const request = supertest(app)

function authHeader(): string {
  return `Bearer ${signToken()}`
}

describe('createFeedback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates a feedback record', async () => {
    const feedback = {
      id: 'mock-uuid',
      nickname: 'TestUser',
      title: 'Test Title',
      content: 'Test Content',
      status: 'open',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    }
    mockPrisma.feedback.create.mockResolvedValue(feedback)

    const res = await request.post('/api/feedback').send({
      nickname: 'TestUser',
      title: 'Test Title',
      content: 'Test Content',
    })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.title).toBe('Test Title')
    expect(res.body.data.content).toBe('Test Content')
    expect(res.body.data.nickname).toBe('TestUser')
    expect(res.body.data.status).toBe('open')
    expect(mockPrisma.feedback.create).toHaveBeenCalledTimes(1)
    expect(mockPrisma.feedback.create).toHaveBeenCalledWith({
      data: { nickname: 'TestUser', title: 'Test Title', content: 'Test Content' },
    })
  })
})

describe('listFeedback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('paginates correctly with default page/limit', async () => {
    const mockFeedbacks = Array.from({ length: 10 }, (_, i) => ({
      id: `id-${i}`,
      nickname: `User${i}`,
      title: `Title ${i}`,
      content: `Content ${i}`,
      status: 'open' as const,
      createdAt: new Date(2026, 0, 1, 0, 0, i),
    }))

    mockPrisma.feedback.findMany.mockResolvedValue(mockFeedbacks)
    mockPrisma.feedback.count.mockResolvedValue(25)

    const res = await request
      .get('/api/admin/feedback')
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(10)
    expect(res.body.meta.total).toBe(25)
    expect(res.body.meta.page).toBe(1)
    expect(res.body.meta.limit).toBe(10)
    expect(res.body.meta.totalPages).toBe(3)

    expect(mockPrisma.feedback.findMany).toHaveBeenCalledWith({
      skip: 0,
      take: 10,
      orderBy: { createdAt: 'desc' },
    })
    expect(mockPrisma.feedback.count).toHaveBeenCalledTimes(1)
  })

  it('respects custom page and limit parameters', async () => {
    mockPrisma.feedback.findMany.mockResolvedValue([])
    mockPrisma.feedback.count.mockResolvedValue(30)

    const res = await request
      .get('/api/admin/feedback?page=2&limit=5')
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.meta.page).toBe(2)
    expect(res.body.meta.limit).toBe(5)
    expect(res.body.meta.totalPages).toBe(6)

    expect(mockPrisma.feedback.findMany).toHaveBeenCalledWith({
      skip: 5,
      take: 5,
      orderBy: { createdAt: 'desc' },
    })
  })
})

describe('resolveFeedback', () => {
  const mockOpenFeedback = {
    id: '00000000-0000-0000-0000-000000000001',
    nickname: 'Test',
    title: 'Test Title',
    content: 'Test Content',
    status: 'open' as const,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  }

  const mockResolvedFeedback = {
    ...mockOpenFeedback,
    status: 'resolved' as const,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('transitions open → resolved', async () => {
    mockPrisma.feedback.findUnique.mockResolvedValue(mockOpenFeedback)
    mockPrisma.feedback.update.mockResolvedValue(mockResolvedFeedback)

    const res = await request
      .patch(`/api/admin/feedback/${mockOpenFeedback.id}/resolve`)
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('resolved')

    expect(mockPrisma.feedback.findUnique).toHaveBeenCalledWith({
      where: { id: mockOpenFeedback.id },
    })
    expect(mockPrisma.feedback.update).toHaveBeenCalledWith({
      where: { id: mockOpenFeedback.id },
      data: { status: 'resolved' },
    })
  })

  it('throws 409 when feedback is already resolved', async () => {
    mockPrisma.feedback.findUnique.mockResolvedValue(mockResolvedFeedback)

    const res = await request
      .patch(`/api/admin/feedback/${mockOpenFeedback.id}/resolve`)
      .set('Authorization', authHeader())

    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('反馈已解决')
    expect(mockPrisma.feedback.update).not.toHaveBeenCalled()
  })

  it('throws 404 when feedback ID does not exist', async () => {
    mockPrisma.feedback.findUnique.mockResolvedValue(null)

    const res = await request
      .patch('/api/admin/feedback/non-existent-id/resolve')
      .set('Authorization', authHeader())

    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('反馈不存在')
    expect(mockPrisma.feedback.update).not.toHaveBeenCalled()
  })
})

describe('route error handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 503 when prisma.create fails', async () => {
    mockPrisma.feedback.create.mockRejectedValue(new Error('DB connection lost'))

    const res = await request.post('/api/feedback').send({
      title: 'Test',
      content: 'Content',
    })

    expect(res.status).toBe(503)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('服务器内部错误')
  })

  it('passes through AppError from prisma.create', async () => {
    const appErr = new AppError(400, 'Custom validation error')
    mockPrisma.feedback.create.mockRejectedValue(appErr)

    const res = await request.post('/api/feedback').send({
      title: 'Test',
      content: 'Content',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('Custom validation error')
  })

  it('returns 500 when prisma.findMany fails in listFeedback', async () => {
    mockPrisma.feedback.findMany.mockRejectedValue(new Error('DB error'))

    const res = await request
      .get('/api/admin/feedback')
      .set('Authorization', authHeader())

    expect(res.status).toBe(500)
    expect(res.body.success).toBe(false)
  })

  it('returns 500 when prisma.findUnique fails in resolveFeedback', async () => {
    mockPrisma.feedback.findUnique.mockRejectedValue(new Error('DB error'))

    const res = await request
      .patch('/api/admin/feedback/00000000-0000-0000-0000-000000000001/resolve')
      .set('Authorization', authHeader())

    expect(res.status).toBe(500)
    expect(res.body.success).toBe(false)
  })
})
