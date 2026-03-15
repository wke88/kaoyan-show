import { post } from '@/utils/request'

// 微信登录
export const wxLogin = (data: { code: string; userInfo: any }) => {
  return post('/auth/wx-login', data)
}

// 更新用户信息
export const updateProfile = (data: any) => {
  return post('/auth/update-profile', data)
}

// 获取用户信息
export const getUserInfo = () => {
  return post('/auth/user-info', {})
}
