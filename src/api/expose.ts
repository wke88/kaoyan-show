import { get, post } from '@/utils/request'

// 获取爆料列表
export const getExposeList = (params: {
  type?: string
  school?: string
  major?: string
  year?: number
  result?: string
  page?: number
  pageSize?: number
}) => {
  return get('/expose/list', params)
}

// 获取爆料详情
export const getExposeDetail = (id: string) => {
  return get(`/expose/${id}`)
}

// 提交爆料
export const createExpose = (data: any) => {
  return post('/expose/create', data)
}

// 获取人气榜
export const getExposeRanking = (params?: { limit?: number }) => {
  return get('/expose/ranking', params)
}

// 标记可信度
export const markCredibility = (data: { id: string; type: 'trust' | 'doubt' }) => {
  return post('/expose/credibility', data)
}

// 获取评论列表
export const getExposeComments = (params: { exposeId: string; page?: number; pageSize?: number }) => {
  return get('/expose/comments', params)
}

// 发表评论
export const addExposeComment = (data: { exposeId: string; content: string }) => {
  return post('/expose/comment', data)
}
