import { defineStore } from 'pinia'

export interface UserInfo {
  id: string
  openid: string
  nickname: string
  avatarUrl: string
  targetSchool: string
  targetMajor: string
  targetYear: number
  points: number
  isVip: boolean
  createdAt: string
}

export interface UserState {
  token: string
  userInfo: UserInfo | null
  isGuest: boolean
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: '',
    userInfo: null,
    isGuest: false,
  }),

  getters: {
    isLoggedIn: (state): boolean => !!state.token && !state.isGuest,
    hasTargetSchool: (state): boolean =>
      !!state.userInfo?.targetSchool && state.userInfo.targetSchool.length > 0,
  },

  actions: {
    setLoginInfo(token: string, userInfo: UserInfo): void {
      this.token = token
      this.userInfo = userInfo
      this.isGuest = false
    },

    logout(): void {
      this.token = ''
      this.userInfo = null
      this.isGuest = false
    },

    enterGuestMode(): void {
      this.isGuest = true
      this.token = ''
      this.userInfo = null
    },

    checkLogin(): boolean {
      if (this.isLoggedIn) {
        return true
      }
      uni.showModal({
        title: '需要登录',
        content: '该功能需要登录后才能使用，是否前往登录？',
        confirmText: '去登录',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            uni.navigateTo({ url: '/pages/login/login' })
          }
        },
      })
      return false
    },

    setTargetSchool(school: string, major: string, year: number): void {
      if (this.userInfo) {
        this.userInfo.targetSchool = school
        this.userInfo.targetMajor = major
        this.userInfo.targetYear = year
      }
    },
  },

  persist: {
    storage: {
      getItem(key: string): string | null {
        return uni.getStorageSync(key) || null
      },
      setItem(key: string, value: string): void {
        uni.setStorageSync(key, value)
      },
      removeItem(key: string): void {
        uni.removeStorageSync(key)
      },
    },
  },
})
