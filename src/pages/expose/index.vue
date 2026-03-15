<template>
  <view class="expose-page">
    <!-- Custom Navigation Bar -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-bar-inner">
        <text class="nav-title">爆料广场</text>
      </view>
    </view>

    <!-- Top Tabs -->
    <view class="tabs-bar">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: activeTab === tab.value }"
        @tap="switchTab(tab.value)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="activeTab === tab.value" class="tab-indicator" />
      </view>
    </view>

    <!-- Filter Bar -->
    <view class="filter-bar">
      <view
        v-for="filter in filterOptions"
        :key="filter.key"
        class="filter-chip"
        :class="{ 'filter-active': isFilterActive(filter.key) }"
        @tap="openFilterModal(filter.key)"
      >
        <text class="filter-label">{{ filter.label }}</text>
        <view v-if="getFilterBadgeCount(filter.key) > 0" class="filter-badge">
          <text class="filter-badge-text">{{ getFilterBadgeCount(filter.key) }}</text>
        </view>
        <text class="filter-arrow">▾</text>
      </view>
    </view>

    <!-- Hot Ranking Banner -->
    <view class="ranking-banner" @tap="navigateToRanking">
      <view class="ranking-banner-inner">
        <text class="ranking-icon">🔥</text>
        <view class="ranking-text-wrap">
          <text class="ranking-title">人气榜</text>
          <text class="ranking-desc">查看各院校热度排行，了解报考热门趋势</text>
        </view>
        <text class="ranking-arrow">›</text>
      </view>
    </view>

    <!-- Expose List -->
    <scroll-view
      class="expose-list"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onPullRefresh"
      @scrolltolower="onLoadMore"
    >
      <view
        v-for="item in filteredList"
        :key="item.id"
        class="expose-card"
        @tap="navigateToExposeDetail(item.id)"
      >
        <!-- Card Header: School + Major + Year + Type Tag -->
        <view class="card-header">
          <view class="card-school-info">
            <text class="school-name">{{ item.school }}</text>
            <text class="major-name">{{ item.major }}</text>
            <text class="year-badge">{{ item.year }}年</text>
          </view>
          <view class="type-tag" :class="getTypeTagClass(item.type)">
            <text class="type-tag-text">{{ getTypeText(item.type) }}</text>
          </view>
        </view>

        <!-- Score & Result Row -->
        <view class="score-result-row">
          <view class="total-score-wrap">
            <text class="total-score-label">总分</text>
            <text class="total-score-value">{{ item.totalScore }}</text>
          </view>
          <view class="result-tag" :class="getResultClass(item.result)">
            <text class="result-tag-text">{{ getResultText(item.result) }}</text>
          </view>
        </view>

        <!-- Subject Scores Grid -->
        <view class="subject-grid">
          <view v-for="subject in item.subjects" :key="subject.name" class="subject-item">
            <text class="subject-name">{{ subject.name }}</text>
            <text class="subject-score">{{ subject.score }}</text>
          </view>
        </view>

        <!-- Credibility Stars -->
        <view class="credibility-row">
          <text class="credibility-label">可信度</text>
          <view class="stars-wrap">
            <text
              v-for="n in 5"
              :key="n"
              class="star"
              :class="n <= item.credibility ? 'star-filled' : 'star-empty'"
            >★</text>
          </view>
          <view class="credibility-tag" :class="getCredibilityTagClass(item.credibility * 20)">
            <text class="credibility-tag-text">{{ getCredibilityLabel(item.credibility) }}</text>
          </view>
        </view>

        <!-- Remark Text -->
        <view v-if="item.remark" class="remark-row">
          <text class="remark-text" :numberOfLines="2">{{ item.remark }}</text>
        </view>

        <!-- Card Footer: stats -->
        <view class="card-footer">
          <text class="footer-time">{{ formatRelativeTime(item.createdAt) }}</text>
          <view class="footer-stats">
            <text class="stat-item">💬 {{ item.commentCount }}</text>
            <text class="stat-item">👁 {{ item.viewCount }}</text>
          </view>
        </view>
      </view>

      <!-- Load More -->
      <view v-if="loading" class="load-more">
        <text class="load-more-text">加载中...</text>
      </view>
      <view v-else-if="noMore" class="load-more">
        <text class="load-more-text">— 没有更多了 —</text>
      </view>
    </scroll-view>

    <!-- Floating Action Button -->
    <view class="fab" @tap="navigateToCreateExpose()">
      <text class="fab-icon">+</text>
    </view>

    <!-- Filter Modal Overlay -->
    <view v-if="filterModalVisible" class="modal-overlay" @tap="closeFilterModal">
      <view class="modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ currentFilterConfig?.label }}</text>
          <text class="modal-close" @tap="closeFilterModal">✕</text>
        </view>
        <view class="modal-body">
          <view
            v-for="opt in currentFilterConfig?.options"
            :key="opt.value"
            class="modal-option"
            :class="{ 'modal-option-active': isOptionSelected(currentFilterKey, opt.value) }"
            @tap="selectFilterOption(currentFilterKey, opt.value)"
          >
            <text class="modal-option-text">{{ opt.label }}</text>
            <text v-if="isOptionSelected(currentFilterKey, opt.value)" class="modal-option-check">✓</text>
          </view>
        </view>
        <view class="modal-footer">
          <view class="modal-btn modal-btn-reset" @tap="resetFilter(currentFilterKey)">
            <text class="modal-btn-text">重置</text>
          </view>
          <view class="modal-btn modal-btn-confirm" @tap="confirmFilter">
            <text class="modal-btn-text">确定</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  formatRelativeTime,
  getResultClass,
  getResultText,
  getTypeTagClass,
  getTypeText,
  getCredibilityTagClass,
  navigateToExposeDetail,
  navigateToCreateExpose,
} from '@/utils/common'

// ---- Types ----
interface SubjectScore {
  name: string
  score: number
}

interface ExposeItem {
  id: string
  school: string
  major: string
  year: number
  type: string
  totalScore: number
  result: string
  subjects: SubjectScore[]
  credibility: number
  remark: string
  commentCount: number
  viewCount: number
  createdAt: string
}

interface FilterOption {
  label: string
  value: string
}

interface FilterConfig {
  key: string
  label: string
  options: FilterOption[]
}

// ---- Status Bar ----
const statusBarHeight = ref(20)
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight ?? 20
})

// ---- Tabs ----
const tabs = [
  { label: '初试', value: 'first' },
  { label: '复试', value: 'second' },
  { label: '调剂', value: 'transfer' },
]
const activeTab = ref('first')

function switchTab(val: string) {
  activeTab.value = val
  loadData(true)
}

// ---- Filters ----
const filterOptions: FilterConfig[] = [
  {
    key: 'school',
    label: '院校筛选',
    options: [
      { label: '北京大学', value: '北京大学' },
      { label: '清华大学', value: '清华大学' },
      { label: '复旦大学', value: '复旦大学' },
      { label: '浙江大学', value: '浙江大学' },
      { label: '中国人民大学', value: '中国人民大学' },
      { label: '南京大学', value: '南京大学' },
    ],
  },
  {
    key: 'major',
    label: '专业筛选',
    options: [
      { label: '计算机科学', value: '计算机科学' },
      { label: '软件工程', value: '软件工程' },
      { label: '经济学', value: '经济学' },
      { label: '金融学', value: '金融学' },
      { label: '法学', value: '法学' },
      { label: '教育学', value: '教育学' },
    ],
  },
  {
    key: 'year',
    label: '年份筛选',
    options: [
      { label: '2025年', value: '2025' },
      { label: '2024年', value: '2024' },
      { label: '2023年', value: '2023' },
      { label: '2022年', value: '2022' },
    ],
  },
  {
    key: 'result',
    label: '结果筛选',
    options: [
      { label: '录取', value: 'admitted' },
      { label: '未录取', value: 'rejected' },
      { label: '待定', value: 'pending' },
    ],
  },
]

const activeFilters = ref<Record<string, string>>({})
const filterModalVisible = ref(false)
const currentFilterKey = ref('')
const currentFilterConfig = computed(() =>
  filterOptions.find(f => f.key === currentFilterKey.value)
)
const tempSelectedOption = ref<Record<string, string>>({})

function isFilterActive(key: string): boolean {
  return !!activeFilters.value[key]
}

function getFilterBadgeCount(key: string): number {
  return activeFilters.value[key] ? 1 : 0
}

function openFilterModal(key: string) {
  currentFilterKey.value = key
  tempSelectedOption.value = { ...activeFilters.value }
  filterModalVisible.value = true
}

function closeFilterModal() {
  filterModalVisible.value = false
}

function isOptionSelected(key: string, value: string): boolean {
  return tempSelectedOption.value[key] === value
}

function selectFilterOption(key: string, value: string) {
  if (tempSelectedOption.value[key] === value) {
    delete tempSelectedOption.value[key]
  } else {
    tempSelectedOption.value = { ...tempSelectedOption.value, [key]: value }
  }
}

function resetFilter(key: string) {
  delete tempSelectedOption.value[key]
}

function confirmFilter() {
  activeFilters.value = { ...tempSelectedOption.value }
  filterModalVisible.value = false
}

// ---- Ranking Navigation ----
function navigateToRanking() {
  uni.navigateTo({ url: '/pages/sub-search/school-rank' })
}

// ---- Mock Data ----
const mockData: ExposeItem[] = [
  {
    id: '1',
    school: '北京大学',
    major: '计算机科学',
    year: 2025,
    type: 'first',
    totalScore: 398,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 78 },
      { name: '英语', score: 82 },
      { name: '数学', score: 142 },
      { name: '专业课', score: 96 },
    ],
    credibility: 5,
    remark: '初试成绩出来了，政治和英语还可以，数学发挥超常，专业课准备得很充分，最终顺利上岸！建议大家早点开始准备专业课。',
    commentCount: 32,
    viewCount: 1280,
    createdAt: '2025-03-10T14:20:00Z',
  },
  {
    id: '2',
    school: '清华大学',
    major: '软件工程',
    year: 2025,
    type: 'first',
    totalScore: 412,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 85 },
      { name: '英语', score: 90 },
      { name: '数学', score: 145 },
      { name: '专业课', score: 92 },
    ],
    credibility: 4,
    remark: '清华软工复试线380，我的初试成绩412，顺利进入复试。复试主要考察项目经历和算法编程，建议提前准备LeetCode和项目展示。',
    commentCount: 56,
    viewCount: 3240,
    createdAt: '2025-03-08T09:15:00Z',
  },
  {
    id: '3',
    school: '复旦大学',
    major: '经济学',
    year: 2024,
    type: 'second',
    totalScore: 365,
    result: 'rejected',
    subjects: [
      { name: '政治', score: 72 },
      { name: '英语', score: 68 },
      { name: '数学', score: 128 },
      { name: '专业课', score: 97 },
    ],
    credibility: 3,
    remark: '初试过线了但复试发挥失常，英语口语拖后腿了，专业课问答也没答好，最终遗憾落榜。今年再战！',
    commentCount: 18,
    viewCount: 870,
    createdAt: '2025-02-25T16:45:00Z',
  },
  {
    id: '4',
    school: '浙江大学',
    major: '金融学',
    year: 2025,
    type: 'transfer',
    totalScore: 340,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 68 },
      { name: '英语', score: 75 },
      { name: '数学', score: 115 },
      { name: '专业课', score: 82 },
    ],
    credibility: 4,
    remark: '第一志愿没过线，参加了浙大的调剂，调剂名额比较多，竞争没有那么激烈，最终成功调剂上岸！',
    commentCount: 25,
    viewCount: 1560,
    createdAt: '2025-03-12T11:30:00Z',
  },
  {
    id: '5',
    school: '中国人民大学',
    major: '法学',
    year: 2024,
    type: 'first',
    totalScore: 375,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 88 },
      { name: '英语', score: 79 },
      { name: '数学', score: 0 },
      { name: '专业课', score: 208 },
    ],
    credibility: 5,
    remark: '法学不考数学，两门专业课合计208分，发挥不错。政治今年题目偏难但我准备充分，英语二比较好拿分。',
    commentCount: 41,
    viewCount: 2100,
    createdAt: '2025-01-18T08:00:00Z',
  },
  {
    id: '6',
    school: '南京大学',
    major: '教育学',
    year: 2025,
    type: 'second',
    totalScore: 352,
    result: 'pending',
    subjects: [
      { name: '政治', score: 74 },
      { name: '英语', score: 71 },
      { name: '数学', score: 0 },
      { name: '专业课', score: 207 },
    ],
    credibility: 3,
    remark: '复试刚结束，感觉发挥一般，等结果中...教育学复试主要是面试，老师们问了很多关于教育理论的问题。',
    commentCount: 12,
    viewCount: 430,
    createdAt: '2025-03-14T20:10:00Z',
  },
  {
    id: '7',
    school: '同济大学',
    major: '建筑学',
    year: 2024,
    type: 'first',
    totalScore: 388,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 76 },
      { name: '英语', score: 73 },
      { name: '数学', score: 138 },
      { name: '专业课', score: 101 },
    ],
    credibility: 4,
    remark: '同济建筑竞争很激烈，过线只是第一步，复试的设计考核很重要。建议大家多画手绘图，提升设计表现能力。',
    commentCount: 29,
    viewCount: 1890,
    createdAt: '2025-02-03T13:55:00Z',
  },
  {
    id: '8',
    school: '华中科技大学',
    major: '电子信息',
    year: 2025,
    type: 'transfer',
    totalScore: 328,
    result: 'admitted',
    subjects: [
      { name: '政治', score: 65 },
      { name: '英语', score: 63 },
      { name: '数学', score: 118 },
      { name: '专业课', score: 82 },
    ],
    credibility: 4,
    remark: '分数不高，原本以为没希望了，没想到调剂还能上华科。调剂系统一开放就要马上填，机会稍纵即逝，大家一定要把握！',
    commentCount: 38,
    viewCount: 2340,
    createdAt: '2025-03-13T17:00:00Z',
  },
]

// ---- List State ----
const exposeList = ref<ExposeItem[]>([])
const loading = ref(false)
const refreshing = ref(false)
const noMore = ref(false)
const page = ref(1)
const pageSize = 5

const filteredList = computed(() => {
  let list = exposeList.value
  const tab = activeTab.value
  const typeMap: Record<string, string> = { first: 'first', second: 'second', transfer: 'transfer' }
  list = list.filter(item => item.type === typeMap[tab])

  if (activeFilters.value.school) {
    list = list.filter(item => item.school === activeFilters.value.school)
  }
  if (activeFilters.value.major) {
    list = list.filter(item => item.major === activeFilters.value.major)
  }
  if (activeFilters.value.year) {
    list = list.filter(item => String(item.year) === activeFilters.value.year)
  }
  if (activeFilters.value.result) {
    list = list.filter(item => item.result === activeFilters.value.result)
  }
  return list
})

function getTypeTagClass(type: string): string {
  const map: Record<string, string> = {
    first: 'tag-first',
    second: 'tag-second',
    transfer: 'tag-transfer',
  }
  return map[type] || 'tag-default'
}

function getTypeText(type: string): string {
  const map: Record<string, string> = {
    first: '初试',
    second: '复试',
    transfer: '调剂',
  }
  return map[type] || '其他'
}

function getCredibilityLabel(level: number): string {
  if (level >= 5) return '非常可信'
  if (level >= 4) return '较可信'
  if (level >= 3) return '一般'
  return '存疑'
}

function loadData(reset = false) {
  if (reset) {
    page.value = 1
    noMore.value = false
    exposeList.value = []
  }
  loading.value = true

  // Simulate async data loading
  setTimeout(() => {
    const allForTab = mockData.filter(item => item.type === activeTab.value)
    const start = (page.value - 1) * pageSize
    const newItems = allForTab.slice(start, start + pageSize)

    if (reset) {
      exposeList.value = newItems
    } else {
      exposeList.value = [...exposeList.value, ...newItems]
    }

    if (newItems.length < pageSize) {
      noMore.value = true
    }
    loading.value = false
    refreshing.value = false
    page.value++
  }, 600)
}

function onPullRefresh() {
  refreshing.value = true
  loadData(true)
}

function onLoadMore() {
  if (loading.value || noMore.value) return
  loadData(false)
}

onMounted(() => {
  loadData(true)
})
</script>

<style lang="scss" scoped>
.expose-page {
  min-height: 100vh;
  background-color: #f5f6fa;
  display: flex;
  flex-direction: column;
}

// Navigation Bar
.nav-bar {
  background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);
  position: sticky;
  top: 0;
  z-index: 100;

  .nav-bar-inner {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nav-title {
    font-size: 17px;
    font-weight: 600;
    color: #fff;
    letter-spacing: 1px;
  }
}

// Tabs
.tabs-bar {
  display: flex;
  background: #fff;
  border-bottom: 1rpx solid #eee;

  .tab-item {
    flex: 1;
    height: 88rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;

    &.active .tab-text {
      color: #4f7cff;
      font-weight: 600;
    }

    .tab-text {
      font-size: 28rpx;
      color: #666;
      transition: color 0.2s;
    }

    .tab-indicator {
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 48rpx;
      height: 4rpx;
      background: #4f7cff;
      border-radius: 2rpx;
    }
  }
}

// Filter Bar
.filter-bar {
  display: flex;
  background: #fff;
  padding: 16rpx 24rpx;
  gap: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
  overflow-x: auto;

  &::-webkit-scrollbar {
    display: none;
  }

  .filter-chip {
    display: flex;
    align-items: center;
    gap: 6rpx;
    padding: 10rpx 20rpx;
    border-radius: 32rpx;
    border: 1rpx solid #e0e0e0;
    background: #f9f9f9;
    flex-shrink: 0;
    cursor: pointer;

    &.filter-active {
      border-color: #4f7cff;
      background: #eef2ff;

      .filter-label {
        color: #4f7cff;
      }

      .filter-arrow {
        color: #4f7cff;
      }
    }

    .filter-label {
      font-size: 24rpx;
      color: #555;
    }

    .filter-badge {
      background: #ff4d4f;
      border-radius: 20rpx;
      padding: 0 8rpx;
      min-width: 28rpx;
      height: 28rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      .filter-badge-text {
        font-size: 20rpx;
        color: #fff;
        line-height: 1;
      }
    }

    .filter-arrow {
      font-size: 22rpx;
      color: #999;
    }
  }
}

// Ranking Banner
.ranking-banner {
  margin: 20rpx 24rpx 8rpx;
  background: linear-gradient(90deg, #fff7e6, #fff3e0);
  border-radius: 16rpx;
  border: 1rpx solid #ffd591;
  overflow: hidden;

  .ranking-banner-inner {
    display: flex;
    align-items: center;
    padding: 20rpx 24rpx;
    gap: 16rpx;
  }

  .ranking-icon {
    font-size: 40rpx;
  }

  .ranking-text-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  .ranking-title {
    font-size: 28rpx;
    font-weight: 700;
    color: #d46b08;
  }

  .ranking-desc {
    font-size: 22rpx;
    color: #ad6800;
  }

  .ranking-arrow {
    font-size: 36rpx;
    color: #fa8c16;
    font-weight: bold;
  }
}

// Expose List
.expose-list {
  flex: 1;
  padding: 8rpx 24rpx 120rpx;
}

// Expose Card
.expose-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16rpx;

  .card-school-info {
    display: flex;
    align-items: center;
    gap: 12rpx;
    flex-wrap: wrap;
    flex: 1;
    margin-right: 16rpx;
  }

  .school-name {
    font-size: 30rpx;
    font-weight: 700;
    color: #222;
  }

  .major-name {
    font-size: 24rpx;
    color: #666;
  }

  .year-badge {
    font-size: 22rpx;
    color: #4f7cff;
    background: #eef2ff;
    padding: 4rpx 12rpx;
    border-radius: 20rpx;
  }
}

// Type Tag
.type-tag {
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  flex-shrink: 0;

  .type-tag-text {
    font-size: 22rpx;
    font-weight: 600;
  }

  &.tag-first {
    background: #e6f4ff;
    .type-tag-text { color: #1677ff; }
  }

  &.tag-second {
    background: #f6ffed;
    .type-tag-text { color: #52c41a; }
  }

  &.tag-transfer {
    background: #fff7e6;
    .type-tag-text { color: #fa8c16; }
  }

  &.tag-default {
    background: #f5f5f5;
    .type-tag-text { color: #999; }
  }
}

// Score & Result
.score-result-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;

  .total-score-wrap {
    display: flex;
    align-items: baseline;
    gap: 8rpx;

    .total-score-label {
      font-size: 24rpx;
      color: #999;
    }

    .total-score-value {
      font-size: 40rpx;
      font-weight: 800;
      color: #222;
    }
  }

  .result-tag {
    padding: 8rpx 24rpx;
    border-radius: 32rpx;

    .result-tag-text {
      font-size: 24rpx;
      font-weight: 600;
    }

    &.result-admitted {
      background: #f6ffed;
      .result-tag-text { color: #52c41a; }
    }

    &.result-rejected {
      background: #fff1f0;
      .result-tag-text { color: #ff4d4f; }
    }

    &.result-pending {
      background: #fff7e6;
      .result-tag-text { color: #fa8c16; }
    }

    &.result-withdrawn {
      background: #f5f5f5;
      .result-tag-text { color: #999; }
    }

    &.result-unknown {
      background: #f5f5f5;
      .result-tag-text { color: #999; }
    }
  }
}

// Subject Grid
.subject-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
  margin-bottom: 16rpx;

  .subject-item {
    background: #f8f9ff;
    border-radius: 12rpx;
    padding: 12rpx 8rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6rpx;

    .subject-name {
      font-size: 20rpx;
      color: #999;
    }

    .subject-score {
      font-size: 28rpx;
      font-weight: 700;
      color: #333;
    }
  }
}

// Credibility
.credibility-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;

  .credibility-label {
    font-size: 22rpx;
    color: #999;
  }

  .stars-wrap {
    display: flex;
    gap: 4rpx;

    .star {
      font-size: 24rpx;

      &.star-filled {
        color: #faad14;
      }

      &.star-empty {
        color: #e0e0e0;
      }
    }
  }

  .credibility-tag {
    padding: 4rpx 12rpx;
    border-radius: 20rpx;

    .credibility-tag-text {
      font-size: 20rpx;
    }

    &.credibility-high {
      background: #f6ffed;
      .credibility-tag-text { color: #52c41a; }
    }

    &.credibility-medium {
      background: #fff7e6;
      .credibility-tag-text { color: #fa8c16; }
    }

    &.credibility-low {
      background: #fff1f0;
      .credibility-tag-text { color: #ff4d4f; }
    }
  }
}

// Remark
.remark-row {
  margin-bottom: 16rpx;

  .remark-text {
    font-size: 26rpx;
    color: #555;
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

// Card Footer
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1rpx solid #f5f5f5;
  padding-top: 16rpx;

  .footer-time {
    font-size: 22rpx;
    color: #bbb;
  }

  .footer-stats {
    display: flex;
    gap: 24rpx;

    .stat-item {
      font-size: 22rpx;
      color: #bbb;
    }
  }
}

// Load More
.load-more {
  text-align: center;
  padding: 32rpx 0;

  .load-more-text {
    font-size: 24rpx;
    color: #bbb;
  }
}

// Floating Action Button
.fab {
  position: fixed;
  right: 40rpx;
  bottom: 160rpx;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(79, 124, 255, 0.45);
  z-index: 50;

  .fab-icon {
    font-size: 56rpx;
    color: #fff;
    line-height: 1;
    font-weight: 300;
  }
}

// Filter Modal
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  align-items: flex-end;
}

.modal-content {
  width: 100%;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 40rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .modal-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #222;
  }

  .modal-close {
    font-size: 32rpx;
    color: #999;
    padding: 8rpx;
  }
}

.modal-body {
  padding: 16rpx 0;
  max-height: 600rpx;
  overflow-y: auto;

  .modal-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28rpx 40rpx;

    &.modal-option-active {
      background: #f0f5ff;

      .modal-option-text {
        color: #4f7cff;
        font-weight: 600;
      }
    }

    .modal-option-text {
      font-size: 28rpx;
      color: #333;
    }

    .modal-option-check {
      font-size: 28rpx;
      color: #4f7cff;
      font-weight: 700;
    }
  }
}

.modal-footer {
  display: flex;
  gap: 24rpx;
  padding: 24rpx 40rpx 32rpx;

  .modal-btn {
    flex: 1;
    height: 88rpx;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    &.modal-btn-reset {
      background: #f5f5f5;

      .modal-btn-text {
        color: #666;
        font-size: 28rpx;
        font-weight: 600;
      }
    }

    &.modal-btn-confirm {
      background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);

      .modal-btn-text {
        color: #fff;
        font-size: 28rpx;
        font-weight: 600;
      }
    }
  }
}
</style>
