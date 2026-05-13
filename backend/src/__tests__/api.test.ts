import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { execSync } from 'child_process'
import supertest from 'supertest'
import app from '../app.js'
import prisma from '../lib/prisma.js'
import { signToken } from '../lib/jwt.js'

const request = supertest(app)

beforeAll(async () => {
  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL! },
  })
})

afterAll(async () => {
  await prisma.$disconnect()
})

beforeEach(async () => {
  await prisma.feedback.deleteMany()
})

function authHeader(): string {
  return `Bearer ${signToken()}`
}

const validFeedback = {
  nickname: 'Tester',
  title: 'Integration Test Title',
  content: 'Integration test content body.',
}

describe('POST /api/feedback', () => {
  it('creates feedback with valid data → 201', async () => {
    const res = await request.post('/api/feedback').send(validFeedback)

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toMatchObject({
      title: validFeedback.title,
      content: validFeedback.content,
      nickname: validFeedback.nickname,
      status: 'open',
    })
    expect(res.body.data.id).toBeDefined()
    expect(res.body.data.createdAt).toBeDefined()
  })

  it('returns 400 when title is missing', async () => {
    const res = await request.post('/api/feedback').send({
      content: 'Some content',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns 400 when content is missing', async () => {
    const res = await request.post('/api/feedback').send({
      title: 'Some title',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns 201 with nickname=null when nickname is empty string', async () => {
    const res = await request.post('/api/feedback').send({
      title: 'No Nickname',
      content: 'Some content',
      nickname: '',
    })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.nickname).toBeNull()
  })

  it('returns 400 when title exceeds 200 characters', async () => {
    const res = await request.post('/api/feedback').send({
      title: 'x'.repeat(201),
      content: 'Some content',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns 400 when content exceeds 5000 characters', async () => {
    const res = await request.post('/api/feedback').send({
      title: 'Long Content',
      content: 'x'.repeat(5001),
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })
})

describe('POST /api/admin/login', () => {
  it('returns 200 + JWT with correct password', async () => {
    const res = await request.post('/api/admin/login').send({
      password: 'dev-admin-2026',
    })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.token).toBeDefined()
    expect(typeof res.body.data.token).toBe('string')
    expect(res.body.data.token.split('.')).toHaveLength(3)
  })

  it('returns 401 with wrong password', async () => {
    const res = await request.post('/api/admin/login').send({
      password: 'wrong-password',
    })

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('密码错误')
  })

  it('returns 400 with empty password', async () => {
    const res = await request.post('/api/admin/login').send({
      password: '',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })
})

describe('GET /api/admin/feedback', () => {
  it('returns 200 with valid token', async () => {
    await prisma.feedback.create({
      data: { title: 'Test', content: 'Content' },
    })

    const res = await request
      .get('/api/admin/feedback')
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(1)
    expect(res.body.meta).toMatchObject({ total: 1, page: 1, limit: 10, totalPages: 1 })
  })

  it('returns 401 without token', async () => {
    const res = await request.get('/api/admin/feedback')

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('未授权访问')
  })

  it('auto-corrects negative page to 1', async () => {
    const res = await request
      .get('/api/admin/feedback?page=-5')
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.meta.page).toBe(1)
  })

  it('clamps limit > 100 to 100', async () => {
    const res = await request
      .get('/api/admin/feedback?limit=200')
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.meta.limit).toBe(100)
  })
})

describe('PATCH /api/admin/feedback/:id/resolve', () => {
  it('resolves open feedback → 200', async () => {
    const fb = await prisma.feedback.create({
      data: { title: 'To Resolve', content: 'Content' },
    })

    const res = await request
      .patch(`/api/admin/feedback/${fb.id}/resolve`)
      .set('Authorization', authHeader())

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('resolved')
  })

  it('returns 409 when feedback already resolved', async () => {
    const fb = await prisma.feedback.create({
      data: { title: 'Already Done', content: 'Content', status: 'resolved' },
    })

    const res = await request
      .patch(`/api/admin/feedback/${fb.id}/resolve`)
      .set('Authorization', authHeader())

    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('反馈已解决')
  })

  it('returns 404 for non-existent ID', async () => {
    const res = await request
      .patch('/api/admin/feedback/00000000-0000-0000-0000-000000009999/resolve')
      .set('Authorization', authHeader())

    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toBe('反馈不存在')
  })

  it('returns 401 without token', async () => {
    const res = await request
      .patch('/api/admin/feedback/00000000-0000-0000-0000-000000000001/resolve')

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })
})
