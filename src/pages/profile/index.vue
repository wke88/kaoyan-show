<template>
  <view class="profile-page">
    <!-- Custom Navigation Bar -->
    <view class="custom-nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-placeholder" />
      <text class="nav-title">我的</text>
      <view class="nav-placeholder" />
    </view>

    <!-- Scroll Content -->
    <scroll-view class="scroll-content" scroll-y :style="{ paddingTop: navBarHeight + 'px' }">

      <!-- User Info Card -->
      <view class="user-info-card" @tap="!userStore.isLoggedIn && handleLogin()">
        <!-- Logged In State -->
        <template v-if="userStore.isLoggedIn && userStore.userInfo">
          <view class="user-info-inner">
            <view class="avatar-circle">
              <text class="avatar-initial">{{ avatarInitial }}</text>
            </view>
            <view class="user-details">
              <text class="user-nickname">{{ userStore.userInfo.nickname }}</text>
              <view class="points-row">
                <text class="points-icon">⭐</text>
                <text class="points-text">积分 {{ userStore.userInfo.points }}</text>
                <view v-if="userStore.userInfo.isVip" class="vip-badge">
                  <text class="vip-text">VIP</text>
                </view>
              </view>
            </view>
            <view class="card-arrow">
              <text class="arrow-text">›</text>
            </view>
          </view>
        </template>

        <!-- Guest / Not Logged In State -->
        <template v-else>
          <view class="user-info-inner">
            <view class="avatar-circle avatar-guest">
              <text class="avatar-guest-icon">👤</text>
            </view>
            <view class="user-details">
              <text class="login-prompt">点击登录</text>
              <text class="guest-subtitle">游客模式</text>
            </view>
            <view class="card-arrow">
              <text class="arrow-text">›</text>
            </view>
          </view>
        </template>
      </view>

      <!-- Target School Section (only if logged in) -->
      <view v-if="userStore.isLoggedIn" class="card target-school-card">
        <view v-if="userStore.hasTargetSchool" class="target-school-content">
          <view class="target-header">
            <view class="section-title-row">
              <text class="target-label">目标院校</text>
            </view>
            <button class="edit-btn" @tap="handleEditTargetSchool">编辑</button>
          </view>
          <view class="target-info-row">
            <view class="target-info-item">
              <text class="target-info-label">院校</text>
              <text class="target-info-value">{{ userStore.userInfo!.targetSchool }}</text>
            </view>
            <view class="target-divider-v" />
            <view class="target-info-item">
              <text class="target-info-label">专业</text>
              <text class="target-info-value">{{ userStore.userInfo!.targetMajor }}</text>
            </view>
            <view class="target-divider-v" />
            <view class="target-info-item">
              <text class="target-info-label">年份</text>
              <text class="target-info-value">{{ userStore.userInfo!.targetYear }}年</text>
            </view>
          </view>
        </view>
        <view v-else class="target-school-empty" @tap="handleSetTargetSchool">
          <text class="target-empty-icon">🎓</text>
          <text class="target-empty-text">设置目标院校</text>
          <text class="target-arrow">›</text>
        </view>
      </view>

      <!-- Quick Entries Grid -->
      <view class="card quick-entries-card">
        <view class="quick-grid">
          <view
            v-for="entry in quickEntries"
            :key="entry.key"
            class="quick-item"
            @tap="handleQuickEntry(entry.key)"
          >
            <view class="quick-icon-wrap">
              <text class="quick-icon">{{ entry.icon }}</text>
            </view>
            <text class="quick-label">{{ entry.label }}</text>
          </view>
        </view>
      </view>

      <!-- 我的爆料 Mini-List -->
      <view class="card my-expose-card">
        <view class="section-header">
          <view class="section-title-bar">
            <text class="section-title-text">我的爆料</text>
          </view>
          <view class="view-all" @tap="handleViewAllExpose">
            <text class="view-all-text">查看全部</text>
            <text class="view-all-arrow">›</text>
          </view>
        </view>

        <view v-if="userStore.isLoggedIn" class="expose-list">
          <view
            v-for="(item, index) in myExposeList"
            :key="item.id"
            class="expose-item"
            :class="{ 'expose-item-last': index === myExposeList.length - 1 }"
            @tap="handleExposeDetail(item.id)"
          >
            <view class="expose-item-left">
              <view class="expose-school-row">
                <text class="expose-school">{{ item.school }}</text>
                <text class="expose-major">{{ item.major }}</text>
              </view>
              <view class="expose-score-row">
                <text class="expose-score-label">总分</text>
                <text class="expose-score">{{ item.totalScore }}</text>
                <text class="expose-year">{{ item.year }}年</text>
              </view>
            </view>
            <view class="expose-item-right">
              <view
                class="expose-result-tag"
                :class="getResultClass(item.result)"
              >
                <text>{{ item.result }}</text>
              </view>
            </view>
          </view>
        </view>

        <view v-else class="expose-login-tip" @tap="handleLogin">
          <text class="login-tip-text">登录后查看我的爆料</text>
          <text class="login-tip-arrow">›</text>
        </view>
      </view>

      <!-- 我的收藏 Tabs -->
      <view class="card my-favorites-card">
        <view class="section-header">
          <view class="section-title-bar">
            <text class="section-title-text">我的收藏</text>
          </view>
        </view>

        <!-- Tab switcher -->
        <view class="favorites-tabs">
          <view
            v-for="tab in favoriteTabs"
            :key="tab.key"
            class="fav-tab-item"
            :class="{ 'fav-tab-active': activeFavoriteTab === tab.key }"
            @tap="activeFavoriteTab = tab.key"
          >
            <text class="fav-tab-text">{{ tab.label }}</text>
          </view>
        </view>

        <!-- Favorites List -->
        <view class="favorites-list">
          <template v-if="filteredFavorites.length > 0">
            <view
              v-for="(item, index) in filteredFavorites"
              :key="item.id"
              class="fav-item"
              :class="{ 'fav-item-last': index === filteredFavorites.length - 1 }"
              @tap="handleFavoriteItemTap(item)"
            >
              <view class="fav-item-content">
                <text class="fav-item-title text-ellipsis">{{ item.title }}</text>
                <text class="fav-item-summary text-ellipsis-2">{{ item.summary }}</text>
              </view>
              <text class="fav-item-arrow">›</text>
            </view>
          </template>
          <view v-else class="favorites-empty">
            <text class="favorites-empty-text">暂无收藏内容</text>
          </view>
        </view>
      </view>

      <!-- Function Menu List -->
      <view class="card menu-card">
        <view
          v-for="(item, index) in menuItems"
          :key="item.key"
          class="menu-item"
          :class="{
            'menu-item-last': index === menuItems.length - 1,
            'menu-item-danger': item.isDanger,
          }"
          @tap="handleMenuTap(item.key)"
        >
          <view class="menu-item-left">
            <text class="menu-icon">{{ item.icon }}</text>
            <text class="menu-label" :class="{ 'menu-label-danger': item.isDanger }">{{ item.label }}</text>
          </view>
          <text v-if="!item.isDanger" class="menu-arrow">›</text>
        </view>
      </view>

      <!-- Bottom Safe Area -->
      <view class="safe-area-bottom-spacer" />
    </scroll-view>

    <!-- Target School Modal -->
    <view v-if="showTargetSchoolModal" class="modal-mask" @tap.self="showTargetSchoolModal = false">
      <view class="modal-container">
        <view class="modal-header">
          <text class="modal-title">设置目标院校</text>
          <text class="modal-close" @tap="showTargetSchoolModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="input-group">
            <text class="input-label">目标院校</text>
            <input
              v-model="targetSchoolInput"
              class="modal-input"
              placeholder="请输入目标院校"
              placeholder-style="color: #999"
            />
          </view>
          <view class="input-group">
            <text class="input-label">目标专业</text>
            <input
              v-model="targetMajorInput"
              class="modal-input"
              placeholder="请输入目标专业"
              placeholder-style="color: #999"
            />
          </view>
          <view class="input-group">
            <text class="input-label">目标年份</text>
            <input
              v-model="targetYearInput"
              class="modal-input"
              type="number"
              placeholder="请输入考研年份，如 2026"
              placeholder-style="color: #999"
            />
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn modal-btn-cancel" @tap="showTargetSchoolModal = false">取消</button>
          <button class="modal-btn modal-btn-confirm" @tap="confirmSetTargetSchool">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useFavoriteStore, type FavoriteType, type FavoriteItem } from '@/stores/favorite'

// ============================================================
// Stores
// ============================================================
const userStore = useUserStore()
const favoriteStore = useFavoriteStore()

// ============================================================
// Navigation bar height computation
// ============================================================
const statusBarHeight = ref(0)
const navBarHeight = ref(88)

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 0
  navBarHeight.value = statusBarHeight.value + 44
})

// ============================================================
// Computed: Avatar initial letter
// ============================================================
const avatarInitial = computed(() => {
  const nickname = userStore.userInfo?.nickname || ''
  return nickname.length > 0 ? nickname.charAt(0).toUpperCase() : '?'
})

// ============================================================
// Quick entries grid
// ============================================================
const quickEntries = [
  { key: 'messages', icon: '💬', label: '我的消息' },
  { key: 'my-expose', icon: '📝', label: '我的爆料' },
  { key: 'my-posts', icon: '📄', label: '我的帖子' },
  { key: 'my-favorites', icon: '⭐', label: '我的收藏' },
]

function handleQuickEntry(key: string) {
  if (!userStore.isLoggedIn) {
    userStore.checkLogin()
    return
  }
  switch (key) {
    case 'messages':
      uni.showToast({ title: '消息中心开发中', icon: 'none' })
      break
    case 'my-expose':
      handleViewAllExpose()
      break
    case 'my-posts':
      uni.showToast({ title: '我的帖子开发中', icon: 'none' })
      break
    case 'my-favorites':
      // Scroll to favorites section
      uni.pageScrollTo({ selector: '.my-favorites-card', duration: 300 })
      break
  }
}

// ============================================================
// Mock data: My Expose List (last 3)
// ============================================================
interface ExposeItem {
  id: string
  school: string
  major: string
  totalScore: number
  year: number
  result: string
}

const allMyExposeList: ExposeItem[] = [
  {
    id: 'e1',
    school: '北京大学',
    major: '计算机科学与技术',
    totalScore: 398,
    year: 2024,
    result: '录取',
  },
  {
    id: 'e2',
    school: '清华大学',
    major: '软件工程',
    totalScore: 410,
    year: 2023,
    result: '调剂',
  },
  {
    id: 'e3',
    school: '复旦大学',
    major: '人工智能',
    totalScore: 375,
    year: 2023,
    result: '未录取',
  },
]

const myExposeList = computed(() => allMyExposeList.slice(0, 3))

function getResultClass(result: string): string {
  if (result === '录取') return 'result-admitted'
  if (result === '调剂') return 'result-transferred'
  return 'result-rejected'
}

function handleViewAllExpose() {
  if (!userStore.isLoggedIn) {
    userStore.checkLogin()
    return
  }
  uni.showToast({ title: '全部爆料开发中', icon: 'none' })
}

function handleExposeDetail(id: string) {
  uni.navigateTo({ url: `/sub-expose/detail/index?id=${id}` })
}

// ============================================================
// Favorites tabs
// ============================================================
type FavoriteTabKey = FavoriteType

const favoriteTabs = [
  { key: 'expose' as FavoriteTabKey, label: '爆料' },
  { key: 'post' as FavoriteTabKey, label: '帖子' },
  { key: 'prospectus' as FavoriteTabKey, label: '招生简章' },
]

const activeFavoriteTab = ref<FavoriteTabKey>('expose')

const filteredFavorites = computed<FavoriteItem[]>(() => {
  return favoriteStore.getFavoritesByType(activeFavoriteTab.value)
})

function handleFavoriteItemTap(item: FavoriteItem) {
  if (item.type === 'expose') {
    uni.navigateTo({ url: `/sub-expose/detail/index?id=${item.id}` })
  } else if (item.type === 'post') {
    uni.navigateTo({ url: `/sub-community/post-detail/index?id=${item.id}` })
  } else {
    uni.showToast({ title: '招生简章开发中', icon: 'none' })
  }
}

// ============================================================
// Target school modal
// ============================================================
const showTargetSchoolModal = ref(false)
const targetSchoolInput = ref('')
const targetMajorInput = ref('')
const targetYearInput = ref('')

function handleSetTargetSchool() {
  if (!userStore.isLoggedIn) {
    userStore.checkLogin()
    return
  }
  targetSchoolInput.value = userStore.userInfo?.targetSchool || ''
  targetMajorInput.value = userStore.userInfo?.targetMajor || ''
  targetYearInput.value = userStore.userInfo?.targetYear?.toString() || ''
  showTargetSchoolModal.value = true
}

function handleEditTargetSchool() {
  handleSetTargetSchool()
}

function confirmSetTargetSchool() {
  const school = targetSchoolInput.value.trim()
  const major = targetMajorInput.value.trim()
  const year = parseInt(targetYearInput.value.trim(), 10)

  if (!school) {
    uni.showToast({ title: '请输入目标院校', icon: 'none' })
    return
  }
  if (!major) {
    uni.showToast({ title: '请输入目标专业', icon: 'none' })
    return
  }
  if (!year || year < 2020 || year > 2035) {
    uni.showToast({ title: '请输入有效的考研年份', icon: 'none' })
    return
  }

  userStore.setTargetSchool(school, major, year)
  showTargetSchoolModal.value = false
  uni.showToast({ title: '设置成功', icon: 'success' })
}

// ============================================================
// Function menu
// ============================================================
interface MenuItem {
  key: string
  icon: string
  label: string
  isDanger?: boolean
}

const menuItems = computed<MenuItem[]>(() => {
  const base: MenuItem[] = [
    { key: 'about', icon: 'ℹ️', label: '关于考研Show' },
    { key: 'privacy', icon: '🔒', label: '隐私政策' },
    { key: 'feedback', icon: '💡', label: '意见反馈' },
    { key: 'update', icon: '🔄', label: '检查更新' },
  ]
  if (userStore.isLoggedIn) {
    base.push({ key: 'logout', icon: '', label: '退出登录', isDanger: true })
  }
  return base
})

function handleMenuTap(key: string) {
  switch (key) {
    case 'about':
      uni.showToast({ title: '关于页面开发中', icon: 'none' })
      break
    case 'privacy':
      uni.showToast({ title: '隐私政策开发中', icon: 'none' })
      break
    case 'feedback':
      uni.showToast({ title: '意见反馈开发中', icon: 'none' })
      break
    case 'update':
      uni.showToast({ title: '已是最新版本', icon: 'success' })
      break
    case 'logout':
      handleLogout()
      break
  }
}

// ============================================================
// Auth actions
// ============================================================
function handleLogin() {
  uni.navigateTo({ url: '/pages/login/index' })
}

function handleLogout() {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出登录吗？',
    confirmText: '退出',
    cancelText: '取消',
    confirmColor: '#FF4D4F',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({ title: '已退出登录', icon: 'success' })
      }
    },
  })
}
</script>

<style lang="scss" scoped>
// ============================================================
// Page Layout
// ============================================================
.profile-page {
  min-height: 100vh;
  background-color: #F5F6FA;
  position: relative;
}

// ============================================================
// Custom Navigation Bar
// ============================================================
.custom-nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: #FFFFFF;
  display: flex;
  align-items: flex-end;
  padding-bottom: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .nav-title {
    flex: 1;
    text-align: center;
    font-size: 34rpx;
    font-weight: 600;
    color: #333333;
    padding-bottom: 2rpx;
  }

  .nav-placeholder {
    min-width: 100rpx;
  }
}

// ============================================================
// Scroll Content
// ============================================================
.scroll-content {
  height: 100vh;
  padding: 20rpx 24rpx 0;
}

// ============================================================
// User Info Card
// ============================================================
.user-info-card {
  border-radius: 20rpx;
  background: linear-gradient(135deg, #4F7CFF 0%, #6B95FF 100%);
  padding: 40rpx 32rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 32rpx rgba(79, 124, 255, 0.35);
  overflow: hidden;
  position: relative;

  // Decorative circles
  &::before {
    content: '';
    position: absolute;
    top: -40rpx;
    right: -40rpx;
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -60rpx;
    right: 60rpx;
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.06);
  }
}

.user-info-inner {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
}

.avatar-circle {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 4rpx solid rgba(255, 255, 255, 0.5);

  &.avatar-guest {
    background: rgba(255, 255, 255, 0.2);
  }
}

.avatar-initial {
  font-size: 48rpx;
  font-weight: 700;
  color: #FFFFFF;
  line-height: 1;
}

.avatar-guest-icon {
  font-size: 52rpx;
  line-height: 1;
}

.user-details {
  flex: 1;
  margin-left: 28rpx;
}

.user-nickname {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
  display: block;
  margin-bottom: 10rpx;
}

.points-row {
  display: flex;
  align-items: center;
}

.points-icon {
  font-size: 22rpx;
  margin-right: 6rpx;
}

.points-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.85);
}

.vip-badge {
  margin-left: 12rpx;
  background: linear-gradient(135deg, #FFD700, #FFA500);
  border-radius: 20rpx;
  padding: 2rpx 12rpx;
}

.vip-text {
  font-size: 20rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.login-prompt {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
  display: block;
  margin-bottom: 8rpx;
}

.guest-subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}

.card-arrow {
  padding-left: 16rpx;
}

.arrow-text {
  font-size: 40rpx;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 300;
}

// ============================================================
// Target School Card
// ============================================================
.target-school-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

.target-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.target-label {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.edit-btn {
  font-size: 24rpx;
  color: #4F7CFF;
  background: rgba(79, 124, 255, 0.1);
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  line-height: 1.4;

  &:active {
    opacity: 0.75;
  }
}

.target-info-row {
  display: flex;
  align-items: center;
  background: #F5F6FA;
  border-radius: 12rpx;
  padding: 20rpx 0;
}

.target-info-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.target-info-label {
  font-size: 22rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.target-info-value {
  font-size: 26rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  padding: 0 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180rpx;
}

.target-divider-v {
  width: 2rpx;
  height: 48rpx;
  background-color: #EEEEEE;
}

.target-school-empty {
  display: flex;
  align-items: center;
  padding: 8rpx 0;
}

.target-empty-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}

.target-empty-text {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

.target-arrow {
  font-size: 36rpx;
  color: #CCCCCC;
}

// ============================================================
// Quick Entries Grid
// ============================================================
.quick-entries-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

.quick-grid {
  display: flex;
  flex-wrap: wrap;
}

.quick-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0;

  &:active {
    opacity: 0.7;
  }
}

.quick-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  background-color: #F0F4FF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14rpx;
  box-shadow: 0 4rpx 12rpx rgba(79, 124, 255, 0.12);
}

.quick-icon {
  font-size: 40rpx;
  line-height: 1;
}

.quick-label {
  font-size: 22rpx;
  color: #555555;
  text-align: center;
}

// ============================================================
// My Expose Card
// ============================================================
.my-expose-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.section-title-bar {
  position: relative;
  padding-left: 16rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 6rpx;
    height: 30rpx;
    background: linear-gradient(180deg, #4F7CFF, #6B95FF);
    border-radius: 3rpx;
  }
}

.section-title-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.view-all {
  display: flex;
  align-items: center;

  &:active {
    opacity: 0.7;
  }
}

.view-all-text {
  font-size: 24rpx;
  color: #999999;
}

.view-all-arrow {
  font-size: 28rpx;
  color: #CCCCCC;
  margin-left: 4rpx;
}

.expose-list {
  border-top: 2rpx solid #F5F6FA;
  padding-top: 8rpx;
}

.expose-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #F5F6FA;

  &.expose-item-last {
    border-bottom: none;
  }

  &:active {
    background-color: #F9F9F9;
  }
}

.expose-item-left {
  flex: 1;
}

.expose-school-row {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.expose-school {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  margin-right: 12rpx;
}

.expose-major {
  font-size: 24rpx;
  color: #666666;
}

.expose-score-row {
  display: flex;
  align-items: center;
}

.expose-score-label {
  font-size: 22rpx;
  color: #999999;
  margin-right: 6rpx;
}

.expose-score {
  font-size: 28rpx;
  font-weight: 700;
  color: #4F7CFF;
  margin-right: 10rpx;
}

.expose-year {
  font-size: 22rpx;
  color: #999999;
}

.expose-item-right {
  margin-left: 20rpx;
}

.expose-result-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6rpx 18rpx;
  border-radius: 100rpx;
  font-size: 22rpx;
  font-weight: 500;

  &.result-admitted {
    background-color: rgba(7, 193, 96, 0.12);
    color: #07C160;
  }

  &.result-rejected {
    background-color: rgba(255, 77, 79, 0.12);
    color: #FF4D4F;
  }

  &.result-transferred {
    background-color: rgba(255, 149, 0, 0.12);
    color: #FF9500;
  }
}

.expose-login-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx 0;

  &:active {
    opacity: 0.7;
  }
}

.login-tip-text {
  font-size: 26rpx;
  color: #4F7CFF;
}

.login-tip-arrow {
  font-size: 28rpx;
  color: #4F7CFF;
  margin-left: 6rpx;
}

// ============================================================
// My Favorites Card
// ============================================================
.my-favorites-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

.favorites-tabs {
  display: flex;
  align-items: center;
  border-bottom: 2rpx solid #EEEEEE;
  margin-bottom: 0;
}

.fav-tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  position: relative;
  cursor: pointer;

  &:active {
    opacity: 0.7;
  }
}

.fav-tab-active {
  .fav-tab-text {
    color: #4F7CFF;
    font-weight: 600;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 40rpx;
    height: 6rpx;
    background: #4F7CFF;
    border-radius: 3rpx;
  }
}

.fav-tab-text {
  font-size: 26rpx;
  color: #999999;
  transition: color 0.2s;
}

.favorites-list {
  padding-top: 8rpx;
}

.fav-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #F5F6FA;

  &.fav-item-last {
    border-bottom: none;
  }

  &:active {
    background-color: #F9F9F9;
  }
}

.fav-item-content {
  flex: 1;
  overflow: hidden;
}

.fav-item-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.fav-item-summary {
  font-size: 24rpx;
  color: #999999;
  display: block;
}

.fav-item-arrow {
  font-size: 32rpx;
  color: #CCCCCC;
  margin-left: 12rpx;
  flex-shrink: 0;
}

.favorites-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
}

.favorites-empty-text {
  font-size: 26rpx;
  color: #BBBBBB;
}

// ============================================================
// Function Menu Card
// ============================================================
.menu-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 0 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 104rpx;
  border-bottom: 2rpx solid #F5F6FA;

  &.menu-item-last {
    border-bottom: none;
  }

  &:active {
    background-color: #F9F9F9;
    margin: 0 -28rpx;
    padding: 0 28rpx;
  }

  &.menu-item-danger {
    justify-content: center;
  }
}

.menu-item-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  font-size: 32rpx;
  margin-right: 20rpx;
  line-height: 1;
}

.menu-label {
  font-size: 28rpx;
  color: #333333;
}

.menu-label-danger {
  color: #FF4D4F;
  font-size: 28rpx;
  text-align: center;
}

.menu-arrow {
  font-size: 36rpx;
  color: #CCCCCC;
}

// ============================================================
// Target School Modal
// ============================================================
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  align-items: flex-end;
}

.modal-container {
  background: #FFFFFF;
  border-radius: 28rpx 28rpx 0 0;
  width: 100%;
  padding: 32rpx 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333333;
}

.modal-close {
  font-size: 32rpx;
  color: #999999;
  padding: 8rpx;
}

.modal-body {
  margin-bottom: 32rpx;
}

.input-group {
  margin-bottom: 24rpx;
}

.input-label {
  font-size: 26rpx;
  color: #666666;
  display: block;
  margin-bottom: 10rpx;
}

.modal-input {
  width: 100%;
  height: 80rpx;
  background: #F5F6FA;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: #333333;
  border: 2rpx solid transparent;

  &:focus {
    border-color: #4F7CFF;
    background: #FFFFFF;
  }
}

.modal-footer {
  display: flex;
  gap: 20rpx;
}

.modal-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;

  &:active {
    opacity: 0.85;
  }
}

.modal-btn-cancel {
  background: #F5F6FA;
  color: #666666;
}

.modal-btn-confirm {
  background: linear-gradient(135deg, #4F7CFF 0%, #6B95FF 100%);
  color: #FFFFFF;
  box-shadow: 0 8rpx 24rpx rgba(79, 124, 255, 0.35);
}

// ============================================================
// Text utilities (local scoped)
// ============================================================
.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

// ============================================================
// Safe area bottom
// ============================================================
.safe-area-bottom-spacer {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
  min-height: 40rpx;
}
</style>
