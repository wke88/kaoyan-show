import { get } from '@/utils/request'

// 招生简章列表
export const getProspectus = (params?: { page?: number; pageSize?: number }) => {
  return get('/info/prospectus', params)
}

// 调剂信息列表
export const getTransferInfo = (params?: { area?: string; major?: string; page?: number; pageSize?: number }) => {
  return get('/info/transfer', params)
}

// 考研政策列表
export const getPolicyList = (params?: { page?: number; pageSize?: number }) => {
  return get('/info/policy', params)
}

// 备考资料列表
export const getMaterialList = (params?: { type?: string; page?: number; pageSize?: number }) => {
  return get('/info/material', params)
}

// 考研日历事件
export const getCalendarEvents = () => {
  return get('/info/calendar')
}
