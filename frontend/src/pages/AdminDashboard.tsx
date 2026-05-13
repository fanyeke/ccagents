import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listFeedback, resolveFeedback, type Feedback } from '../lib/api'

const LIMIT = 10

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [resolvingId, setResolvingId] = useState<string | null>(null)

  const token = sessionStorage.getItem('admin_token')

  useEffect(() => {
    if (!token) {
      navigate('/admin', { replace: true })
    }
  }, [token, navigate])

  const fetchList = async (p: number) => {
    if (!token) return
    setLoading(true)
    setErrorMsg('')
    const res = await listFeedback(p, LIMIT, token)
    setLoading(false)

    if (res.success && res.data) {
      setFeedbacks(res.data)
      if (res.meta) {
        setTotalPages(res.meta.totalPages)
        setTotal(res.meta.total)
      }
    } else {
      setErrorMsg(res.error || '加载失败')
    }
  }

  useEffect(() => {
    fetchList(page)
  }, [page, token])

  const handleResolve = async (id: string) => {
    if (!token) return
    setResolvingId(id)
    const res = await resolveFeedback(id, token)
    setResolvingId(null)

    if (res.success) {
      setFeedbacks((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: 'resolved' as const } : f)),
      )
    } else {
      setErrorMsg(res.error || '操作失败')
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token')
    navigate('/admin', { replace: true })
  }

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const truncate = (text: string, max: number) =>
    text.length > max ? text.slice(0, max) + '...' : text

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">管理后台</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            退出登录
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {loading && (
          <div className="text-center text-gray-500 py-12">加载中...</div>
        )}

        {errorMsg && !loading && (
          <div className="text-center py-12">
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm inline-block">
              {errorMsg}
            </div>
            <br />
            <button
              onClick={() => fetchList(page)}
              className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              重试
            </button>
          </div>
        )}

        {!loading && !errorMsg && feedbacks.length === 0 && (
          <div className="text-center text-gray-500 py-12">
            暂无反馈
          </div>
        )}

        {!loading && !errorMsg && feedbacks.length > 0 && (
          <>
            <div className="space-y-3">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 truncate">
                          {fb.title}
                        </span>
                        {fb.status === 'resolved' ? (
                          <span className="shrink-0 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                            已解决
                          </span>
                        ) : (
                          <span className="shrink-0 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full">
                            待解决
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        {truncate(fb.content, 120)}
                      </p>
                      <div className="text-xs text-gray-400">
                        <span>{fb.nickname || '匿名'}</span>
                        <span className="mx-1">·</span>
                        <span>{formatTime(fb.createdAt)}</span>
                      </div>
                    </div>
                    {fb.status === 'open' && (
                      <button
                        onClick={() => handleResolve(fb.id)}
                        disabled={resolvingId === fb.id}
                        className="shrink-0 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                      >
                        {resolvingId === fb.id ? '处理中...' : '标记已解决'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-600">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                上一页
              </button>
              <span>
                第 {page} 页 / 共 {totalPages} 页（共 {total} 条）
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                下一页
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
