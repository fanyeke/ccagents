import { useState } from 'react'
import { submitFeedback } from '../lib/api'

const MAX_NICKNAME = 50
const MAX_TITLE = 200
const MAX_CONTENT = 5000

export default function SubmitPage() {
  const [nickname, setNickname] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccessMsg('')
    setErrorMsg('')

    if (!title.trim()) {
      setErrorMsg('请输入标题')
      return
    }
    if (title.length > MAX_TITLE) {
      setErrorMsg(`标题不能超过${MAX_TITLE}字`)
      return
    }
    if (nickname.length > MAX_NICKNAME) {
      setErrorMsg(`昵称不能超过${MAX_NICKNAME}字`)
      return
    }
    if (!content.trim()) {
      setErrorMsg('请输入反馈内容')
      return
    }
    if (content.length > MAX_CONTENT) {
      setErrorMsg(`反馈内容不能超过${MAX_CONTENT}字`)
      return
    }

    setLoading(true)
    const res = await submitFeedback(nickname, title.trim(), content.trim())
    setLoading(false)

    if (res.success) {
      setSuccessMsg('反馈提交成功！')
      setNickname('')
      setTitle('')
      setContent('')
    } else {
      setErrorMsg(res.error || '提交失败，请稍后重试')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">提交反馈</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              昵称 <span className="text-gray-400">(选填)</span>
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={MAX_NICKNAME}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="你的昵称"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              标题 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="反馈标题"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              内容 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={MAX_CONTENT}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              placeholder="请详细描述你的反馈内容"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '提交中...' : '提交反馈'}
          </button>
        </form>

        {successMsg && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  )
}
