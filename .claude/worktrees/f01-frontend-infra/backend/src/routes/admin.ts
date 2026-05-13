import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { signToken } from '../lib/jwt.js'
import { authMiddleware, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/error.js'

const router = Router()

const loginSchema = z.object({
  password: z.string().min(1, '密码不能为空'),
})

router.post('/login', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { password } = loginSchema.parse(req.body)

    const adminPassword = process.env.ADMIN_PASSWORD || 'dev-admin-2026'

    if (password !== adminPassword) {
      res.status(401).json({ success: false, error: '密码错误' })
      return
    }

    const token = signToken()
    res.json({ success: true, data: { token } })
  } catch (err) {
    next(err)
  }
})

router.get('/feedback', authMiddleware, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let page = parseInt(req.query.page as string, 10) || 1
    let limit = parseInt(req.query.limit as string, 10) || 10

    if (page < 1) page = 1
    if (limit < 1) limit = 1
    if (limit > 100) limit = 100

    const skip = (page - 1) * limit

    const [data, total] = await Promise.all([
      prisma.feedback.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.feedback.count(),
    ])

    const totalPages = Math.ceil(total / limit)

    res.json({
      success: true,
      data,
      meta: { total, page, limit, totalPages },
    })
  } catch (err) {
    next(err)
  }
})

router.patch('/feedback/:id/resolve', authMiddleware, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    const existing = await prisma.feedback.findUnique({ where: { id } })

    if (!existing) {
      res.status(404).json({ success: false, error: '反馈不存在' })
      return
    }

    if (existing.status === 'resolved') {
      res.status(409).json({ success: false, error: '反馈已解决' })
      return
    }

    const feedback = await prisma.feedback.update({
      where: { id },
      data: { status: 'resolved' },
    })

    res.json({ success: true, data: feedback })
  } catch (err) {
    next(err)
  }
})

export default router
