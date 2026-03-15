import config, { StatusCode } from '../config/env'
import { useUserStore } from '../stores/user'

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS' | 'TRACE' | 'CONNECT'
  data?: Record<string, any> | string | ArrayBuffer
  header?: Record<string, string>
  showLoading?: boolean
}

interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

function request<T = any>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {}, showLoading = false } = options

  if (showLoading) {
    uni.showLoading({ title: '加载中...', mask: true })
  }

  const userStore = useUserStore()
  const token = userStore.token

  if (token) {
    header['Authorization'] = `Bearer ${token}`
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${config.baseURL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...header,
      },
      timeout: config.timeout,
      success(res) {
        if (showLoading) {
          uni.hideLoading()
        }

        const response = res.data as ApiResponse<T>

        if (response.code === StatusCode.SUCCESS) {
          resolve(response.data)
        } else if (
          response.code === StatusCode.UNAUTHORIZED ||
          response.code === StatusCode.TOKEN_EXPIRED
        ) {
          // Clear user state and redirect to login
          userStore.logout()
          uni.navigateTo({ url: '/pages/login/index' })
          reject(new Error(response.message || '请先登录'))
        } else if (response.code === StatusCode.FORBIDDEN) {
          uni.showToast({ title: response.message || '权限不足', icon: 'none' })
          reject(new Error(response.message || '权限不足'))
        } else {
          uni.showToast({ title: response.message || '请求失败', icon: 'none' })
          reject(new Error(response.message || '请求失败'))
        }
      },
      fail(err) {
        if (showLoading) {
          uni.hideLoading()
        }
        uni.showToast({ title: '网络请求失败', icon: 'none' })
        reject(err)
      },
    })
  })
}

export function get<T = any>(
  url: string,
  data?: Record<string, any>,
  options?: Omit<RequestOptions, 'url' | 'method' | 'data'>
): Promise<T> {
  return request<T>({ ...options, url, method: 'GET', data })
}

export function post<T = any>(
  url: string,
  data?: Record<string, any>,
  options?: Omit<RequestOptions, 'url' | 'method' | 'data'>
): Promise<T> {
  return request<T>({ ...options, url, method: 'POST', data })
}

export default request
