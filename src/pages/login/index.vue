<template>
  <view class="login-page">
    <!-- Top Decorative Header -->
    <view class="header-section">
      <view class="header-gradient">
        <!-- Logo & App Name -->
        <view class="logo-wrap">
          <view class="logo-icon-circle">
            <text class="logo-emoji">🎓</text>
          </view>
          <text class="app-name">考研Show</text>
          <text class="app-tagline">打破考研信息差，助力上岸之路</text>
        </view>

        <!-- Feature Highlights -->
        <view class="features-wrap">
          <view v-for="feature in features" :key="feature.text" class="feature-item">
            <text class="feature-icon">{{ feature.icon }}</text>
            <text class="feature-text">{{ feature.text }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Login Actions -->
    <view class="login-section">
      <!-- WeChat Login Button -->
      <view
        class="wechat-btn"
        :class="{ 'btn-loading': loading }"
        @tap="handleWechatLogin"
      >
        <text class="wechat-icon">💬</text>
        <text class="wechat-btn-text">{{ loading ? '登录中...' : '微信一键登录' }}</text>
      </view>

      <!-- Guest Mode Button -->
      <view class="guest-btn" @tap="handleGuestMode">
        <text class="guest-btn-text">游客模式浏览</text>
      </view>

      <!-- Privacy Agreement -->
      <view class="agreement-row" @tap="toggleAgreement">
        <view class="checkbox-wrap">
          <view class="checkbox" :class="{ 'checkbox-checked': agreed }">
            <text v-if="agreed" class="checkbox-check">✓</text>
          </view>
        </view>
        <text class="agreement-text">
          我已阅读并同意
          <text class="agreement-link" @tap.stop="openPrivacy">《隐私政策》</text>
          和
          <text class="agreement-link" @tap.stop="openTerms">《用户协议》</text>
        </text>
      </view>

      <!-- Error hint for agreement -->
      <view v-if="showAgreementHint" class="agreement-hint">
        <text class="hint-text">请先同意隐私政策和用户协议</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { wxLogin } from '@/api/auth'

// ---- Store ----
const userStore = useUserStore()

// ---- State ----
const loading = ref(false)
const agreed = ref(false)
const showAgreementHint = ref(false)

// ---- Features ----
const features = [
  { icon: '🎯', text: '真实录取数据' },
  { icon: '🔥', text: '备考经验交流' },
  { icon: '📊', text: '院校录取分析' },
]

// ---- Methods ----
function toggleAgreement() {
  agreed.value = !agreed.value
  if (agreed.value) {
    showAgreementHint.value = false
  }
}

function checkAgreement(): boolean {
  if (!agreed.value) {
    showAgreementHint.value = true
    uni.showToast({
      title: '请先同意隐私政策和用户协议',
      icon: 'none',
      duration: 2000,
    })
    return false
  }
  return true
}

async function handleWechatLogin() {
  if (!checkAgreement()) return
  if (loading.value) return

  loading.value = true

  try {
    // Get wx login code
    const loginResult = await new Promise<WechatMiniprogram.LoginSuccessCallbackResult>(
      (resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject,
        })
      }
    )

    const { code } = loginResult

    // Call backend login API
    const res = await wxLogin({ code, userInfo: {} }) as any

    if (res && res.data) {
      const { token, userInfo } = res.data
      userStore.setLoginInfo(token, userInfo)

      uni.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500,
      })

      // Navigate back after brief delay
      setTimeout(() => {
        const pages = getCurrentPages()
        if (pages.length > 1) {
          uni.navigateBack()
        } else {
          uni.switchTab({ url: '/pages/index/index' })
        }
      }, 1500)
    } else {
      throw new Error('登录失败，请重试')
    }
  } catch (err: any) {
    console.error('WeChat login error:', err)
    uni.showToast({
      title: err?.message || '登录失败，请重试',
      icon: 'none',
      duration: 2000,
    })
  } finally {
    loading.value = false
  }
}

function handleGuestMode() {
  if (!checkAgreement()) return

  userStore.enterGuestMode()

  uni.showToast({
    title: '已进入游客模式',
    icon: 'none',
    duration: 1500,
  })

  setTimeout(() => {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      uni.navigateBack()
    } else {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }, 1500)
}

function openPrivacy() {
  uni.showModal({
    title: '隐私政策',
    content: '我们非常重视您的隐私，您的个人信息将受到严格保护，详情请查看完整隐私政策文档。',
    showCancel: false,
    confirmText: '知道了',
  })
}

function openTerms() {
  uni.showModal({
    title: '用户协议',
    content: '使用考研Show即代表您同意遵守我们的用户服务协议，详情请查看完整用户协议文档。',
    showCancel: false,
    confirmText: '知道了',
  })
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: #f5f6fa;
  display: flex;
  flex-direction: column;
}

// Header Section
.header-section {
  flex-shrink: 0;
}

.header-gradient {
  background: linear-gradient(160deg, #4f7cff 0%, #6b95ff 60%, #8ab0ff 100%);
  padding-top: calc(env(safe-area-inset-top) + 80rpx);
  padding-bottom: 80rpx;
  padding-left: 48rpx;
  padding-right: 48rpx;
  position: relative;
  overflow: hidden;

  // Decorative circles
  &::before {
    content: '';
    position: absolute;
    top: -120rpx;
    right: -80rpx;
    width: 400rpx;
    height: 400rpx;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 50%;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -160rpx;
    left: -100rpx;
    width: 500rpx;
    height: 500rpx;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 50%;
  }
}

// Logo
.logo-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 60rpx;
  position: relative;
  z-index: 1;
}

.logo-icon-circle {
  width: 160rpx;
  height: 160rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(10px);
  margin-bottom: 8rpx;

  .logo-emoji {
    font-size: 80rpx;
    line-height: 1;
  }
}

.app-name {
  font-size: 52rpx;
  font-weight: 800;
  color: #fff;
  letter-spacing: 4rpx;
  text-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.15);
}

.app-tagline {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  letter-spacing: 1px;
  text-align: center;
}

// Features
.features-wrap {
  display: flex;
  justify-content: center;
  gap: 32rpx;
  position: relative;
  z-index: 1;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.25);
  min-width: 160rpx;

  .feature-icon {
    font-size: 36rpx;
    line-height: 1;
  }

  .feature-text {
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.95);
    font-weight: 500;
    white-space: nowrap;
  }
}

// Login Section
.login-section {
  flex: 1;
  background: #fff;
  border-radius: 48rpx 48rpx 0 0;
  margin-top: -40rpx;
  padding: 60rpx 48rpx;
  padding-bottom: calc(env(safe-area-inset-bottom) + 60rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32rpx;
  box-shadow: 0 -8rpx 40rpx rgba(0, 0, 0, 0.08);
}

// WeChat Login Button
.wechat-btn {
  width: 100%;
  height: 96rpx;
  background: #07c160;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  box-shadow: 0 8rpx 24rpx rgba(7, 193, 96, 0.4);
  cursor: pointer;
  transition: opacity 0.2s;

  &.btn-loading {
    opacity: 0.7;
  }

  .wechat-icon {
    font-size: 40rpx;
    line-height: 1;
  }

  .wechat-btn-text {
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
    letter-spacing: 1px;
  }
}

// Guest Mode Button
.guest-btn {
  cursor: pointer;
  padding: 16rpx 40rpx;

  .guest-btn-text {
    font-size: 28rpx;
    color: #888;
    text-decoration: underline;
    text-underline-offset: 4rpx;
  }
}

// Privacy Agreement
.agreement-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  cursor: pointer;
  padding: 0 8rpx;

  .checkbox-wrap {
    padding-top: 2rpx;
    flex-shrink: 0;
  }

  .checkbox {
    width: 36rpx;
    height: 36rpx;
    border-radius: 8rpx;
    border: 2rpx solid #d0d0d0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    background: #fff;

    &.checkbox-checked {
      background: #4f7cff;
      border-color: #4f7cff;

      .checkbox-check {
        color: #fff;
        font-size: 24rpx;
        font-weight: bold;
        line-height: 1;
      }
    }
  }

  .agreement-text {
    font-size: 24rpx;
    color: #888;
    line-height: 1.6;
    flex: 1;

    .agreement-link {
      color: #4f7cff;
      font-weight: 500;
    }
  }
}

// Agreement Hint
.agreement-hint {
  .hint-text {
    font-size: 22rpx;
    color: #ff4d4f;
  }
}
</style>
