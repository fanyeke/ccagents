import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const feedbacks = [
  { id: '00000000-0000-0000-0000-000000000001', nickname: '张三', title: '首页加载速度太慢', content: '最近首页加载需要5秒以上，严重影响使用体验，请优化性能。', status: 'open' as const },
  { nickname: '李四', title: '希望增加夜间模式', content: '晚上使用太亮了，希望能增加夜间模式或者深色主题。', status: 'open' as const },
  { nickname: '王五', title: '搜索功能不准确', content: '搜索关键词经常返回不相关的结果，建议改进搜索算法。', status: 'resolved' as const },
  { nickname: null, title: '注册流程过于复杂', content: '注册需要填写太多信息，建议简化注册流程，支持手机号快捷注册。', status: 'resolved' as const },
  { nickname: '赵六', title: '支付页面经常卡顿', content: '在支付页面点击确认后经常卡住，需要刷新才能看到结果。', status: 'open' as const },
  { nickname: '小明', title: '希望支持多语言', content: '建议增加英文和日文支持，方便海外用户使用。', status: 'open' as const },
  { nickname: null, title: '推送通知不够及时', content: '消息推送经常延迟5-10分钟，重要消息无法及时收到。', status: 'open' as const },
  { nickname: '小红', title: '视频播放器需要改进', content: '视频播放不支持倍速播放，也没有画中画功能，希望改进。', status: 'resolved' as const },
  { nickname: '测试用户', title: '数据导出功能建议', content: '希望能支持导出成Excel和PDF格式，方便数据分析。', status: 'open' as const },
  { nickname: '老张', title: '好友系统bug', content: '添加好友后有时不显示在好友列表中，刷新后才能看到。', status: 'open' as const },
  { nickname: null, title: '上传文件大小限制太小', content: '目前只能上传10MB的文件，希望能增加到50MB以上。', status: 'open' as const },
  { nickname: 'Alex', title: '移动端适配问题', content: '在iPhone SE上部分按钮被遮挡，底部导航栏显示不完整。', status: 'resolved' as const },
  { nickname: '新用户999', title: '首次使用引导不够完善', content: '注册后不知道从哪里开始，建议增加新手引导流程。', status: 'open' as const },
  { nickname: null, title: '通知开关不同步', content: '网页端关闭通知后，移动端仍然会收到推送，设置不同步。', status: 'open' as const },
  { nickname: '资深用户', title: '收藏夹管理功能太弱', content: '收藏夹不能创建子分类，也不能批量管理，建议增强。', status: 'open' as const },
]

async function main() {
  console.log('Seeding database...')

  for (const feedback of feedbacks) {
    await prisma.feedback.create({ data: feedback })
  }

  console.log(`Seeded ${feedbacks.length} feedback entries.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
