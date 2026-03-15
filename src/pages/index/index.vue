<template>
  <view class="page-container">
    <!-- Custom Navigation Bar -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="nav-logo">
          <text class="nav-logo-icon">📚</text>
          <text class="nav-title">考研Show</text>
        </view>
        <view class="nav-search-btn" @tap="handleSearchTap">
          <text class="search-icon">🔍</text>
          <text class="search-placeholder">搜索院校、专业、经验...</text>
        </view>
        <view class="nav-avatar">
          <image class="avatar-img" src="/static/images/avatar-default.png" mode="aspectFill" />
        </view>
      </view>
    </view>

    <!-- Main Scroll Content -->
    <scroll-view
      class="scroll-content"
      :style="{ top: navBarHeight + 'px' }"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      refresher-background="#F5F6FA"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <!-- Banner Swiper -->
      <view class="banner-section">
        <swiper
          class="banner-swiper"
          :indicator-dots="true"
          :autoplay="true"
          :interval="3500"
          :duration="500"
          indicator-color="rgba(255,255,255,0.5)"
          indicator-active-color="#ffffff"
          circular
        >
          <swiper-item v-for="(banner, index) in banners" :key="index">
            <view class="banner-item" :style="{ background: banner.bgColor }" @tap="handleBannerTap(banner)">
              <view class="banner-text-area">
                <text class="banner-tag">{{ banner.tag }}</text>
                <text class="banner-title">{{ banner.title }}</text>
                <text class="banner-subtitle">{{ banner.subtitle }}</text>
              </view>
              <view class="banner-icon-area">
                <text class="banner-big-icon">{{ banner.icon }}</text>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>

      <!-- Quick Entry Grid -->
      <view class="section quick-entry-section">
        <view class="quick-grid">
          <view
            v-for="(entry, index) in quickEntries"
            :key="index"
            class="quick-item"
            @tap="handleQuickEntry(entry)"
          >
            <view class="quick-icon-wrap" :style="{ background: entry.bgColor }">
              <text class="quick-icon">{{ entry.icon }}</text>
            </view>
            <text class="quick-label">{{ entry.label }}</text>
          </view>
        </view>
      </view>

      <!-- Popularity Ranking 人气榜 -->
      <view class="section ranking-section">
        <view class="section-header">
          <view class="section-title-wrap">
            <text class="section-icon">🔥</text>
            <text class="section-title">人气榜</text>
            <text class="section-subtitle">Top 6</text>
          </view>
          <view class="section-more" @tap="handleMoreRanking">
            <text class="more-text">更多</text>
            <text class="more-arrow">›</text>
          </view>
        </view>
        <view class="ranking-list">
          <view
            v-for="(item, index) in rankingItems"
            :key="item.id"
            class="ranking-item"
            @tap="navigateToExposeDetail(item.id)"
          >
            <view class="rank-num-wrap" :class="getRankClass(index)">
              <text class="rank-num">{{ index + 1 }}</text>
            </view>
            <view class="ranking-info">
              <text class="ranking-school">{{ item.school }}</text>
              <text class="ranking-major">{{ item.major }}</text>
            </view>
            <view class="ranking-meta">
              <text class="ranking-heat">{{ item.heat }}热度</text>
              <text class="ranking-result" :class="getResultClass(item.result)">{{ getResultText(item.result) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Latest Expose List -->
      <view class="section expose-section">
        <view class="section-header">
          <view class="section-title-wrap">
            <text class="section-icon">📋</text>
            <text class="section-title">最新爆料</text>
          </view>
          <view class="section-more" @tap="handleMoreExpose">
            <text class="more-text">更多</text>
            <text class="more-arrow">›</text>
          </view>
        </view>

        <!-- Filter Tabs -->
        <view class="filter-tabs">
          <view
            v-for="tab in filterTabs"
            :key="tab.key"
            class="filter-tab"
            :class="{ active: activeTab === tab.key }"
            @tap="handleTabChange(tab.key)"
          >
            <text class="tab-text">{{ tab.label }}</text>
          </view>
        </view>

        <!-- Expose Card List -->
        <view class="expose-list">
          <view
            v-for="item in filteredExposeList"
            :key="item.id"
            class="expose-card"
            @tap="navigateToExposeDetail(item.id)"
          >
            <view class="card-header">
              <view class="card-author">
                <image class="author-avatar" :src="item.avatar" mode="aspectFill" />
                <view class="author-info">
                  <text class="author-name">{{ item.author }}</text>
                  <text class="post-time">{{ formatRelativeTime(item.createdAt) }}</text>
                </view>
              </view>
              <view class="card-tags">
                <text class="type-tag" :class="getTypeTagClass(item.type)">{{ getTypeText(item.type) }}</text>
                <text class="category-tag" :class="getCategoryTagClass(item.category)">{{ getCategoryText(item.category) }}</text>
              </view>
            </view>

            <view class="card-body">
              <view class="card-school-info">
                <text class="school-name">{{ item.school }}</text>
                <text class="school-sep">·</text>
                <text class="major-name">{{ item.major }}</text>
                <text class="result-badge" :class="getResultClass(item.result)">{{ getResultText(item.result) }}</text>
              </view>
              <text class="card-content">{{ item.content }}</text>
            </view>

            <view class="card-footer">
              <view class="footer-stat">
                <text class="stat-icon">👁</text>
                <text class="stat-num">{{ item.views }}</text>
              </view>
              <view class="footer-stat">
                <text class="stat-icon">💬</text>
                <text class="stat-num">{{ item.comments }}</text>
              </view>
              <view class="footer-stat">
                <text class="stat-icon">👍</text>
                <text class="stat-num">{{ item.likes }}</text>
              </view>
              <view class="footer-credibility">
                <text class="credibility-label">可信度</text>
                <view class="credibility-bar">
                  <view class="credibility-fill" :style="{ width: item.credibility + '%', background: getCredibilityColor(item.credibility) }"></view>
                </view>
                <text class="credibility-val">{{ item.credibility }}%</text>
              </view>
            </view>
          </view>
        </view>

        <!-- Load More Indicator -->
        <view class="load-more-area">
          <view v-if="isLoadingMore" class="loading-indicator">
            <text class="loading-text">加载中...</text>
          </view>
          <view v-else-if="noMoreData" class="no-more">
            <text class="no-more-text">— 已加载全部内容 —</text>
          </view>
        </view>
      </view>

      <!-- Bottom Safe Area -->
      <view class="bottom-safe"></view>
    </scroll-view>

    <!-- Floating Action Button -->
    <view class="fab" @tap="handleFabTap">
      <text class="fab-icon">✏️</text>
      <text class="fab-text">爆料</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import {
  formatRelativeTime,
  getResultClass,
  getResultText,
  getTypeTagClass,
  getTypeText,
  getRankClass,
  navigateToExposeDetail,
  navigateToSearch,
  navigateToCreateExpose
} from '@/utils/common'

// ==================== Types ====================
interface Banner {
  id: string
  title: string
  subtitle: string
  tag: string
  icon: string
  bgColor: string
  url?: string
}

interface QuickEntry {
  id: string
  label: string
  icon: string
  bgColor: string
  url: string
}

interface RankingItem {
  id: string
  school: string
  major: string
  heat: string
  result: string
}

interface ExposeItem {
  id: string
  author: string
  avatar: string
  school: string
  major: string
  type: string
  category: string
  result: string
  content: string
  views: number
  comments: number
  likes: number
  credibility: number
  createdAt: string
}

// ==================== State ====================
const statusBarHeight = ref(0)
const navBarHeight = ref(44)
const isRefreshing = ref(false)
const isLoadingMore = ref(false)
const noMoreData = ref(false)
const activeTab = ref('all')
const page = ref(1)

// ==================== Mock Data ====================
const banners = ref<Banner[]>([
  {
    id: '1',
    title: '2025考研录取结果',
    subtitle: '全网最快爆料，抢先了解录取动态',
    tag: '🔔 实时更新',
    icon: '🎓',
    bgColor: 'linear-gradient(135deg, #4F7CFF 0%, #7B9FFF 100%)',
    url: '/pages/expose/list?category=admission'
  },
  {
    id: '2',
    title: '复试经验大汇总',
    subtitle: '来自学长学姐的真实复试攻略',
    tag: '📖 经验分享',
    icon: '💡',
    bgColor: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)',
    url: '/pages/expose/list?category=retest'
  },
  {
    id: '3',
    title: '调剂信息实时播报',
    subtitle: '多所高校调剂名额，把握最后机会',
    tag: '⚡ 紧急调剂',
    icon: '📢',
    bgColor: 'linear-gradient(135deg, #11998E 0%, #38EF7D 100%)',
    url: '/pages/expose/list?category=transfer'
  }
])

const quickEntries = ref<QuickEntry[]>([
  { id: '1', label: '录取爆料', icon: '🎯', bgColor: '#FFF3E0', url: '/pages/expose/list?category=admission' },
  { id: '2', label: '复试经验', icon: '📝', bgColor: '#E8F5E9', url: '/pages/expose/list?category=retest' },
  { id: '3', label: '调剂信息', icon: '🔄', bgColor: '#E3F2FD', url: '/pages/expose/list?category=transfer' },
  { id: '4', label: '备考资料', icon: '📚', bgColor: '#FCE4EC', url: '/pages/resource/list' },
  { id: '5', label: '院校对比', icon: '🏫', bgColor: '#EDE7F6', url: '/pages/school/compare' },
  { id: '6', label: '考研日历', icon: '📅', bgColor: '#E0F7FA', url: '/pages/tools/calendar' }
])

const rankingItems = ref<RankingItem[]>([
  { id: 'r1', school: '北京大学', major: '计算机科学与技术', heat: '9.8k', result: 'admitted' },
  { id: 'r2', school: '清华大学', major: '软件工程', heat: '8.5k', result: 'admitted' },
  { id: 'r3', school: '复旦大学', major: '金融学', heat: '7.2k', result: 'admitted' },
  { id: 'r4', school: '浙江大学', major: '人工智能', heat: '6.9k', result: 'pending' },
  { id: 'r5', school: '中国人民大学', major: '法学', heat: '5.4k', result: 'admitted' },
  { id: 'r6', school: '上海交通大学', major: '机械工程', heat: '4.8k', result: 'rejected' }
])

const allExposeList = ref<ExposeItem[]>([
  {
    id: 'e1',
    author: '小明同学',
    avatar: '/static/images/avatar-default.png',
    school: '北京大学',
    major: '计算机科学与技术',
    type: 'experience',
    category: 'admission',
    result: 'admitted',
    content: '今天收到了北大计算机的录取通知！备考了整整一年，终于成功上岸。分享一下我的备考经验：数学全程刷了三遍真题，英语单词坚持每天背，专业课找了学长的笔记真的很有用。',
    views: 2341,
    comments: 87,
    likes: 456,
    credibility: 92,
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
  },
  {
    id: 'e2',
    author: '考研人阿华',
    avatar: '/static/images/avatar-default.png',
    school: '复旦大学',
    major: '金融学',
    type: 'tips',
    category: 'retest',
    result: 'admitted',
    content: '复旦金融复试刚结束，整体感觉良好。面试主要问了宏观经济形势和近期热点事件，英语口语部分要求自我介绍并用英语回答一道政治经济学问题。',
    views: 1876,
    comments: 63,
    likes: 312,
    credibility: 88,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    id: 'e3',
    author: '调剂小分队',
    avatar: '/static/images/avatar-default.png',
    school: '华中科技大学',
    major: '电子信息工程',
    type: 'resource',
    category: 'transfer',
    result: 'admitted',
    content: '华科电子信息接受调剂！目前还有5个名额，要求总分320以上，英语50+，快来联系导师。我通过调剂成功上岸，提供模板和经验。',
    views: 3210,
    comments: 124,
    likes: 678,
    credibility: 76,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e4',
    author: '落榜的勇者',
    avatar: '/static/images/avatar-default.png',
    school: '南京大学',
    major: '物理学',
    type: 'complaint',
    category: 'admission',
    result: 'rejected',
    content: '南大物理今年录取分数线超出预期，复试线380分，比去年高了25分。感觉今年竞争特别激烈，很多初试高分的同学都没过复试，有点懵。',
    views: 987,
    comments: 45,
    likes: 123,
    credibility: 71,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e5',
    author: '清华上岸者',
    avatar: '/static/images/avatar-default.png',
    school: '清华大学',
    major: '软件工程',
    type: 'experience',
    category: 'admission',
    result: 'admitted',
    content: '清华软工上岸！初试410分，复试综合排名第2。复试机试题比较难，建议提前练习算法竞赛题。导师面试主要聊科研兴趣，提前了解导师研究方向很重要。',
    views: 4523,
    comments: 201,
    likes: 892,
    credibility: 95,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e6',
    author: '备考达人777',
    avatar: '/static/images/avatar-default.png',
    school: '中国人民大学',
    major: '法学',
    type: 'tips',
    category: 'retest',
    result: 'admitted',
    content: '人大法学复试技巧分享：复试前要把最新的司法解释和典型案例都过一遍，老师非常喜欢考热点案例分析。英文阅读部分节奏要控制好，不要因为紧张而语速过快。',
    views: 1654,
    comments: 78,
    likes: 267,
    credibility: 84,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e7',
    author: '转战同济ing',
    avatar: '/static/images/avatar-default.png',
    school: '同济大学',
    major: '城乡规划',
    type: 'question',
    category: 'transfer',
    result: 'pending',
    content: '同济城规调剂有没有同学了解情况？我初试330分，专业课142，英语54。不知道还有没有机会，在线等急！已经发了邮件给两位导师但还没有回复。',
    views: 743,
    comments: 32,
    likes: 56,
    credibility: 65,
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'e8',
    author: '浙大化工er',
    avatar: '/static/images/avatar-default.png',
    school: '浙江大学',
    major: '化学工程',
    type: 'experience',
    category: 'admission',
    result: 'admitted',
    content: '浙大化工终于上岸！推荐大家重点看历年真题和学姐们整理的考点总结。化工原理这门课一定要搞清楚原理，不能死记公式，否则遇到变形题就会懵。',
    views: 1123,
    comments: 41,
    likes: 187,
    credibility: 89,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  }
])

const filterTabs = [
  { key: 'all', label: '全部' },
  { key: 'admission', label: '初试' },
  { key: 'retest', label: '复试' },
  { key: 'transfer', label: '调剂' }
]

// ==================== Computed ====================
const filteredExposeList = computed(() => {
  if (activeTab.value === 'all') return allExposeList.value
  return allExposeList.value.filter(item => item.category === activeTab.value)
})

// ==================== Helper Functions ====================
function getCategoryTagClass(category: string): string {
  const map: Record<string, string> = {
    admission: 'cat-admission',
    retest: 'cat-retest',
    transfer: 'cat-transfer'
  }
  return map[category] || 'cat-default'
}

function getCategoryText(category: string): string {
  const map: Record<string, string> = {
    admission: '初试',
    retest: '复试',
    transfer: '调剂'
  }
  return map[category] || '其他'
}

function getCredibilityColor(val: number): string {
  if (val >= 85) return '#4CAF50'
  if (val >= 65) return '#FF9800'
  return '#F44336'
}

// ==================== Lifecycle ====================
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 0
  navBarHeight.value = statusBarHeight.value + 44
})

// ==================== Event Handlers ====================
function handleSearchTap() {
  navigateToSearch()
}

function handleBannerTap(banner: Banner) {
  if (banner.url) {
    uni.navigateTo({ url: banner.url })
  }
}

function handleQuickEntry(entry: QuickEntry) {
  uni.navigateTo({ url: entry.url })
}

function handleMoreRanking() {
  uni.navigateTo({ url: '/pages/ranking/index' })
}

function handleMoreExpose() {
  uni.navigateTo({ url: '/pages/expose/list' })
}

function handleTabChange(key: string) {
  activeTab.value = key
}

function handleFabTap() {
  navigateToCreateExpose()
}

// ==================== Pull Down Refresh ====================
onPullDownRefresh(() => {
  isRefreshing.value = true
  page.value = 1
  noMoreData.value = false
  setTimeout(() => {
    isRefreshing.value = false
    uni.stopPullDownRefresh()
  }, 1200)
})

function onRefresh() {
  isRefreshing.value = true
  page.value = 1
  noMoreData.value = false
  setTimeout(() => {
    isRefreshing.value = false
  }, 1200)
}

// ==================== Load More ====================
onReachBottom(() => {
  loadMore()
})

function onLoadMore() {
  loadMore()
}

function loadMore() {
  if (isLoadingMore.value || noMoreData.value) return
  isLoadingMore.value = true
  setTimeout(() => {
    if (page.value >= 3) {
      noMoreData.value = true
    } else {
      page.value += 1
    }
    isLoadingMore.value = false
  }, 1000)
}
</script>

<style lang="scss" scoped>
// ==================== Variables ====================
$primary: #4F7CFF;
$bg: #F5F6FA;
$card-bg: #FFFFFF;
$text-primary: #1A1A2E;
$text-secondary: #666888;
$text-muted: #9999AA;
$border-radius: 16rpx;
$card-shadow: 0 2rpx 12rpx rgba(79, 124, 255, 0.08);

// ==================== Page Container ====================
.page-container {
  min-height: 100vh;
  background: $bg;
  position: relative;
}

// ==================== Navigation Bar ====================
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: #FFFFFF;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);

  .nav-content {
    display: flex;
    align-items: center;
    height: 88rpx;
    padding: 0 24rpx;
    gap: 16rpx;
  }

  .nav-logo {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex-shrink: 0;

    .nav-logo-icon {
      font-size: 40rpx;
    }

    .nav-title {
      font-size: 32rpx;
      font-weight: 700;
      color: $primary;
      letter-spacing: 1rpx;
    }
  }

  .nav-search-btn {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8rpx;
    background: $bg;
    border-radius: 40rpx;
    padding: 12rpx 24rpx;

    .search-icon {
      font-size: 28rpx;
    }

    .search-placeholder {
      font-size: 24rpx;
      color: $text-muted;
    }
  }

  .nav-avatar {
    flex-shrink: 0;
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    overflow: hidden;
    border: 2rpx solid rgba(79, 124, 255, 0.2);

    .avatar-img {
      width: 100%;
      height: 100%;
    }
  }
}

// ==================== Scroll Content ====================
.scroll-content {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: $bg;
}

// ==================== Banner Section ====================
.banner-section {
  padding: 20rpx 24rpx 0;

  .banner-swiper {
    height: 220rpx;
    border-radius: $border-radius;
    overflow: hidden;
  }

  .banner-item {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 40rpx;
    border-radius: $border-radius;
  }

  .banner-text-area {
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .banner-tag {
      font-size: 20rpx;
      color: rgba(255, 255, 255, 0.85);
      background: rgba(255, 255, 255, 0.25);
      padding: 4rpx 12rpx;
      border-radius: 20rpx;
      width: fit-content;
    }

    .banner-title {
      font-size: 34rpx;
      font-weight: 700;
      color: #FFFFFF;
      line-height: 1.3;
    }

    .banner-subtitle {
      font-size: 22rpx;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.4;
      max-width: 360rpx;
    }
  }

  .banner-icon-area {
    .banner-big-icon {
      font-size: 100rpx;
      opacity: 0.9;
    }
  }
}

// ==================== Section Common ====================
.section {
  margin: 20rpx 24rpx 0;
  background: $card-bg;
  border-radius: $border-radius;
  padding: 28rpx 24rpx;
  box-shadow: $card-shadow;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;

  .section-title-wrap {
    display: flex;
    align-items: center;
    gap: 8rpx;

    .section-icon {
      font-size: 32rpx;
    }

    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: $text-primary;
    }

    .section-subtitle {
      font-size: 22rpx;
      color: $primary;
      background: rgba(79, 124, 255, 0.1);
      padding: 2rpx 12rpx;
      border-radius: 20rpx;
      margin-left: 4rpx;
    }
  }

  .section-more {
    display: flex;
    align-items: center;
    gap: 2rpx;

    .more-text {
      font-size: 24rpx;
      color: $text-muted;
    }

    .more-arrow {
      font-size: 28rpx;
      color: $text-muted;
    }
  }
}

// ==================== Quick Entry Grid ====================
.quick-entry-section {
  padding: 24rpx;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx 16rpx;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;

  .quick-icon-wrap {
    width: 100rpx;
    height: 100rpx;
    border-radius: 28rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .quick-icon {
      font-size: 48rpx;
    }
  }

  .quick-label {
    font-size: 24rpx;
    color: $text-primary;
    font-weight: 500;
    text-align: center;
  }
}

// ==================== Ranking Section ====================
.ranking-section {
  // inherits .section
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0F8;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  &:first-child {
    padding-top: 0;
  }

  .rank-num-wrap {
    width: 48rpx;
    height: 48rpx;
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #F0F0F8;

    .rank-num {
      font-size: 24rpx;
      font-weight: 700;
      color: $text-secondary;
    }

    &.rank-gold {
      background: linear-gradient(135deg, #FFD700, #FFA500);
      .rank-num { color: #FFFFFF; }
    }

    &.rank-silver {
      background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
      .rank-num { color: #FFFFFF; }
    }

    &.rank-bronze {
      background: linear-gradient(135deg, #CD7F32, #A0522D);
      .rank-num { color: #FFFFFF; }
    }
  }

  .ranking-info {
    flex: 1;
    min-width: 0;

    .ranking-school {
      font-size: 28rpx;
      font-weight: 600;
      color: $text-primary;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ranking-major {
      font-size: 22rpx;
      color: $text-muted;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 4rpx;
    }
  }

  .ranking-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6rpx;
    flex-shrink: 0;

    .ranking-heat {
      font-size: 20rpx;
      color: #FF6B6B;
      font-weight: 500;
    }

    .ranking-result {
      font-size: 20rpx;
      padding: 2rpx 10rpx;
      border-radius: 8rpx;
    }
  }
}

// ==================== Result Badges ====================
.result-admitted {
  background: rgba(76, 175, 80, 0.12);
  color: #2E7D32;
}

.result-rejected {
  background: rgba(244, 67, 54, 0.12);
  color: #C62828;
}

.result-pending {
  background: rgba(255, 152, 0, 0.12);
  color: #E65100;
}

.result-withdrawn {
  background: rgba(158, 158, 158, 0.12);
  color: #616161;
}

.result-unknown {
  background: rgba(158, 158, 158, 0.12);
  color: $text-muted;
}

// ==================== Expose Section ====================
.expose-section {
  padding-bottom: 16rpx;
}

.filter-tabs {
  display: flex;
  gap: 12rpx;
  margin-bottom: 24rpx;

  .filter-tab {
    padding: 10rpx 28rpx;
    border-radius: 30rpx;
    background: $bg;
    transition: all 0.2s;

    .tab-text {
      font-size: 26rpx;
      color: $text-secondary;
    }

    &.active {
      background: rgba(79, 124, 255, 0.12);

      .tab-text {
        color: $primary;
        font-weight: 600;
      }
    }
  }
}

.expose-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.expose-card {
  background: $bg;
  border-radius: 12rpx;
  padding: 20rpx;

  .card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 14rpx;

    .card-author {
      display: flex;
      align-items: center;
      gap: 12rpx;

      .author-avatar {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        background: #E8E8F0;
        flex-shrink: 0;
      }

      .author-info {
        display: flex;
        flex-direction: column;
        gap: 4rpx;

        .author-name {
          font-size: 26rpx;
          font-weight: 600;
          color: $text-primary;
        }

        .post-time {
          font-size: 20rpx;
          color: $text-muted;
        }
      }
    }

    .card-tags {
      display: flex;
      align-items: center;
      gap: 8rpx;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
  }

  .card-body {
    .card-school-info {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8rpx;
      margin-bottom: 10rpx;

      .school-name {
        font-size: 26rpx;
        font-weight: 600;
        color: $text-primary;
      }

      .school-sep {
        font-size: 22rpx;
        color: $text-muted;
      }

      .major-name {
        font-size: 24rpx;
        color: $text-secondary;
      }

      .result-badge {
        font-size: 20rpx;
        padding: 2rpx 10rpx;
        border-radius: 8rpx;
      }
    }

    .card-content {
      font-size: 26rpx;
      color: $text-secondary;
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    gap: 20rpx;
    margin-top: 16rpx;
    padding-top: 14rpx;
    border-top: 1rpx solid rgba(0, 0, 0, 0.04);

    .footer-stat {
      display: flex;
      align-items: center;
      gap: 6rpx;

      .stat-icon {
        font-size: 22rpx;
      }

      .stat-num {
        font-size: 22rpx;
        color: $text-muted;
      }
    }

    .footer-credibility {
      display: flex;
      align-items: center;
      gap: 8rpx;
      margin-left: auto;

      .credibility-label {
        font-size: 20rpx;
        color: $text-muted;
        flex-shrink: 0;
      }

      .credibility-bar {
        width: 80rpx;
        height: 8rpx;
        background: #EEEEF5;
        border-radius: 4rpx;
        overflow: hidden;

        .credibility-fill {
          height: 100%;
          border-radius: 4rpx;
          transition: width 0.3s ease;
        }
      }

      .credibility-val {
        font-size: 20rpx;
        color: $text-secondary;
        font-weight: 500;
        flex-shrink: 0;
        min-width: 50rpx;
      }
    }
  }
}

// ==================== Type Tags ====================
.type-tag, .category-tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-weight: 500;
}

.tag-experience { background: rgba(79, 124, 255, 0.1); color: $primary; }
.tag-tips { background: rgba(76, 175, 80, 0.1); color: #2E7D32; }
.tag-question { background: rgba(255, 152, 0, 0.1); color: #E65100; }
.tag-resource { background: rgba(103, 58, 183, 0.1); color: #4A148C; }
.tag-complaint { background: rgba(244, 67, 54, 0.1); color: #B71C1C; }
.tag-default { background: #F0F0F8; color: $text-muted; }

.cat-admission { background: rgba(79, 124, 255, 0.1); color: $primary; }
.cat-retest { background: rgba(255, 107, 107, 0.1); color: #C62828; }
.cat-transfer { background: rgba(17, 153, 142, 0.1); color: #004D40; }
.cat-default { background: #F0F0F8; color: $text-muted; }

// ==================== Load More ====================
.load-more-area {
  padding: 24rpx 0 8rpx;
  display: flex;
  justify-content: center;

  .loading-indicator, .no-more {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .loading-text, .no-more-text {
    font-size: 24rpx;
    color: $text-muted;
  }
}

// ==================== Bottom Safe Area ====================
.bottom-safe {
  height: 140rpx;
}

// ==================== Floating Action Button ====================
.fab {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 112rpx;
  height: 112rpx;
  background: $primary;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  box-shadow: 0 8rpx 24rpx rgba(79, 124, 255, 0.4);
  z-index: 99;

  .fab-icon {
    font-size: 36rpx;
    line-height: 1;
  }

  .fab-text {
    font-size: 20rpx;
    color: #FFFFFF;
    font-weight: 600;
    line-height: 1;
  }
}
</style>
