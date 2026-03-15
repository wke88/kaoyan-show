import { get, post } from '@/utils/request'

// 获取帖子列表
export const getPosts = (params: {
  tab?: string
  tag?: string
  page?: number
  pageSize?: number
}) => {
  return get('/community/posts', params)
}

// 获取帖子详情
export const getPostDetail = (id: string) => {
  return get(`/community/post/${id}`)
}

// 发布帖子
export const createPost = (data: any) => {
  return post('/community/post', data)
}

// 点赞帖子
export const likePost = (data: { postId: string }) => {
  return post('/community/like', data)
}

// 获取帖子评论
export const getPostComments = (params: { postId: string; page?: number; pageSize?: number }) => {
  return get('/community/comments', params)
}

// 发表评论
export const addPostComment = (data: { postId: string; content: string }) => {
  return post('/community/comment', data)
}

// 举报帖子
export const reportPost = (data: { postId: string; reason: string }) => {
  return post('/community/report', data)
}

// 获取热门帖子
export const getHotPosts = (params?: { limit?: number }) => {
  return get('/community/hot', params)
}
