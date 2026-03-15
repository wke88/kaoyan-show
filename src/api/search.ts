import { get } from '@/utils/request'

// 全局搜索
export const globalSearch = (params: { keyword: string; type?: string; page?: number; pageSize?: number }) => {
  return get('/search', params)
}

// 热门搜索词
export const getHotKeywords = () => {
  return get('/search/hot-keywords')
}

// 院校统计数据
export const getSchoolStats = (params: { school: string }) => {
  return get('/search/school-stats', params)
}

// 首页聚合数据
export const getHomeData = () => {
  return get('/home/data')
}
