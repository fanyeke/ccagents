import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { AppError } from '../middleware/error.js'

const router = Router()

const createFeedbackSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200个字符'),
  content: z.string().min(1, '内容不能为空').max(5000, '内容不能超过5000个字符'),
  nickname: z
    .string()
    .max(50, '昵称不能超过50个字符')
    .optional()
    .transform((val) => (val === '' || val === undefined ? null : val)),
})

router.post('/feedback', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createFeedbackSchema.parse(req.body)

    const feedback = await prisma.feedback.create({ data })

    res.status(201).json({ success: true, data: feedback })
  } catch (err) {
    if (err instanceof AppError) {
      next(err)
      return
    }
    if (err instanceof z.ZodError) {
      next(err)
      return
    }
    next(new AppError(503, '服务器内部错误'))
  }
})

export default router
