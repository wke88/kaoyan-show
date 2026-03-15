<template>
  <view class="search-page">
    <!-- Fixed Search Header Bar -->
    <view class="search-header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="search-header-inner">
        <view class="back-btn" @tap="handleBack">
          <text class="back-icon">←</text>
          <text class="back-text">返回</text>
        </view>
        <view class="search-input-wrap">
          <input
            class="search-input"
            v-model="keyword"
            placeholder="搜索院校、专业、关键词..."
            placeholder-class="search-placeholder"
            :focus="inputFocused"
            confirm-type="search"
            @confirm="handleSearch"
            @input="onInput"
          />
          <view v-if="keyword" class="clear-btn" @tap="clearKeyword">
            <text class="clear-icon">✕</text>
          </view>
        </view>
        <view class="search-confirm-btn" @tap="handleSearch">
          <text class="search-confirm-text">搜索</text>
        </view>
      </view>
    </view>

    <!-- Before Search State -->
    <scroll-view v-if="!hasSearched" class="pre-search-content" scroll-y>
      <!-- 热门搜索 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">热门搜索</text>
        </view>
        <view class="hot-tags">
          <view
            v-for="tag in hotSearchTags"
            :key="tag"
            class="hot-tag"
            @tap="selectHotTag(tag)"
          >
            <text class="hot-tag-text">{{ tag }}</text>
          </view>
        </view>
      </view>

      <!-- 搜索历史 -->
      <view v-if="searchHistory.length > 0" class="section">
        <view class="section-header">
          <text class="section-title">搜索历史</text>
          <view class="clear-history-btn" @tap="clearHistory">
            <text class="clear-history-text">清空</text>
          </view>
        </view>
        <view class="history-list">
          <view
            v-for="(item, index) in searchHistory"
            :key="index"
            class="history-item"
            @tap="selectHistory(item)"
          >
            <text class="history-icon">◷</text>
            <text class="history-text">{{ item }}</text>
            <view class="history-del" @tap.stop="removeHistory(index)">
              <text class="history-del-icon">✕</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- After Search State -->
    <view v-else class="search-results">
      <!-- Result Count -->
      <view class="result-count-bar">
        <text class="result-count-text">
          共找到 <text class="result-count-num">{{ totalResultCount }}</text> 条相关结果
        </text>
      </view>

      <!-- Result Tabs -->
      <view class="result-tabs">
        <view
          v-for="tab in resultTabs"
          :key="tab.value"
          class="result-tab"
          :class="{ active: activeTab === tab.value }"
          @tap="activeTab = tab.value"
        >
          <text class="result-tab-text">{{ tab.label }}</text>
          <view v-if="activeTab === tab.value" class="result-tab-indicator" />
        </view>
      </view>

      <scroll-view class="result-scroll" scroll-y>
        <!-- 院校统计汇总卡片 -->
        <view v-if="matchedSchool && (activeTab === 'all' || activeTab === 'expose')" class="school-stat-card">
          <view class="school-stat-header">
            <text class="school-stat-name">{{ matchedSchool.name }}</text>
          </view>
          <view class="school-stat-grid">
            <view class="stat-grid-item">
              <text class="stat-grid-value">{{ matchedSchool.totalExpose }}</text>
              <text class="stat-grid-label">总爆料数</text>
            </view>
            <view class="stat-grid-item">
              <text class="stat-grid-value">{{ matchedSchool.admitCount }}</text>
              <text class="stat-grid-label">录取人数</text>
            </view>
            <view class="stat-grid-item">
              <text class="stat-grid-value">{{ matchedSchool.transferCount }}</text>
              <text class="stat-grid-label">调剂人数</text>
            </view>
            <view class="stat-grid-item">
              <text class="stat-grid-value">{{ matchedSchool.avgScore }}</text>
              <text class="stat-grid-label">平均总分</text>
            </view>
          </view>
          <view class="school-stat-footer">
            <view class="view-detail-btn" @tap="navigateToSchoolDetail(matchedSchool.name)">
              <text class="view-detail-text">查看详情</text>
              <text class="view-detail-arrow">›</text>
            </view>
          </view>
        </view>

        <!-- 爆料结果 -->
        <view v-if="activeTab === 'all' || activeTab === 'expose'">
          <view v-if="filteredExposeResults.length > 0">
            <view class="result-section-title" v-if="activeTab === 'all'">
              <text class="rs-title-text">爆料</text>
              <text class="rs-title-count">{{ filteredExposeResults.length }}条</text>
            </view>
            <view
              v-for="item in filteredExposeResults"
              :key="item.id"
              class="expose-card"
              @tap="navigateToExposeDetail(item.id)"
            >
              <view class="expose-card-header">
                <text class="expose-school">{{ item.school }}</text>
                <text class="expose-major">{{ item.major }}</text>
                <text class="expose-year">{{ item.year }}年</text>
              </view>
              <view class="expose-score-row">
                <view class="expose-score-wrap">
                  <text class="expose-score-label">总分</text>
                  <text class="expose-score-value">{{ item.totalScore }}</text>
                </view>
                <view class="expose-result-tag" :class="getResultClass(item.result)">
                  <text class="expose-result-text">{{ getResultText(item.result) }}</text>
                </view>
              </view>
              <view class="expose-card-footer">
                <text class="expose-time">{{ formatRelativeTime(item.createdAt) }}</text>
              </view>
            </view>
          </view>
          <view v-else-if="activeTab === 'expose'" class="empty-state">
            <text class="empty-icon">🔍</text>
            <text class="empty-text">没有找到相关爆料</text>
          </view>
        </view>

        <!-- 社区结果 -->
        <view v-if="activeTab === 'all' || activeTab === 'community'">
          <view v-if="filteredPostResults.length > 0">
            <view class="result-section-title" v-if="activeTab === 'all'">
              <text class="rs-title-text">社区</text>
              <text class="rs-title-count">{{ filteredPostResults.length }}条</text>
            </view>
            <view
              v-for="item in filteredPostResults"
              :key="item.id"
              class="post-card"
              @tap="navigateToPostDetail(item.id)"
            >
              <text class="post-title">{{ item.title }}</text>
              <text class="post-summary">{{ item.summary }}</text>
              <view class="post-card-footer">
                <text class="post-author">{{ item.author }}</text>
                <view class="post-stats">
                  <text class="post-stat-item">💬 {{ item.commentCount }}</text>
                  <text class="post-stat-item">👁 {{ item.viewCount }}</text>
                </view>
              </view>
            </view>
          </view>
          <view v-else-if="activeTab === 'community'" class="empty-state">
            <text class="empty-icon">🔍</text>
            <text class="empty-text">没有找到相关社区帖子</text>
          </view>
        </view>

        <!-- 招生信息结果 -->
        <view v-if="activeTab === 'all' || activeTab === 'info'">
          <view v-if="filteredProspectusResults.length > 0">
            <view class="result-section-title" v-if="activeTab === 'all'">
              <text class="rs-title-text">招生信息</text>
              <text class="rs-title-count">{{ filteredProspectusResults.length }}条</text>
            </view>
            <view
              v-for="item in filteredProspectusResults"
              :key="item.id"
              class="prospectus-card"
            >
              <view class="prospectus-card-left">
                <text class="prospectus-school">{{ item.school }}</text>
                <text class="prospectus-year-badge">{{ item.year }}年</text>
              </view>
              <view class="prospectus-card-right">
                <text class="prospectus-date">{{ item.date }}</text>
              </view>
            </view>
          </view>
          <view v-else-if="activeTab === 'info'" class="empty-state">
            <text class="empty-icon">🔍</text>
            <text class="empty-text">没有找到相关招生信息</text>
          </view>
        </view>

        <!-- All empty state -->
        <view v-if="activeTab === 'all' && totalResultCount === 0" class="empty-state">
          <text class="empty-icon">🔍</text>
          <text class="empty-text">没有找到与"{{ keyword }}"相关的内容</text>
          <text class="empty-hint">换个关键词试试</text>
        </view>

        <view class="scroll-bottom-spacer" />
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  navigateToExposeDetail,
  navigateToPostDetail,
  navigateToSchoolDetail,
  formatRelativeTime,
  getResultClass,
  getResultText,
  getPageOptions,
} from '@/utils/common'

// ---- Types ----
interface SchoolStat {
  name: string
  totalExpose: number
  admitCount: number
  transferCount: number
  avgScore: number
}

interface ExposeResult {
  id: string
  school: string
  major: string
  year: number
  totalScore: number
  result: string
  createdAt: string
}

interface PostResult {
  id: string
  title: string
  summary: string
  author: string
  commentCount: number
  viewCount: number
}

interface ProspectusResult {
  id: string
  school: string
  year: number
  date: string
}

// ---- Status Bar ----
const statusBarHeight = ref(20)

// ---- State ----
const keyword = ref('')
const inputFocused = ref(true)
const hasSearched = ref(false)
const activeTab = ref('all')

const resultTabs = [
  { label: '全部', value: 'all' },
  { label: '爆料', value: 'expose' },
  { label: '社区', value: 'community' },
  { label: '招生信息', value: 'info' },
]

// ---- Hot Search Tags ----
const hotSearchTags = [
  '北京大学', '清华大学', '复旦大学', '中国人民大学',
  '浙江大学', '南京大学', '武汉大学', '四川大学',
  '计算机', '金融', '法学', '新闻',
]

// ---- Search History ----
const HISTORY_KEY = 'search_history'
const searchHistory = ref<string[]>([])

function loadHistory() {
  try {
    const stored = uni.getStorageSync(HISTORY_KEY)
    if (stored && Array.isArray(stored)) {
      searchHistory.value = stored
    }
  } catch (e) {
    searchHistory.value = []
  }
}

function saveHistory() {
  try {
    uni.setStorageSync(HISTORY_KEY, searchHistory.value)
  } catch (e) {
    // ignore
  }
}

function addToHistory(kw: string) {
  const trimmed = kw.trim()
  if (!trimmed) return
  const list = searchHistory.value.filter(item => item !== trimmed)
  list.unshift(trimmed)
  searchHistory.value = list.slice(0, 20)
  saveHistory()
}

function removeHistory(index: number) {
  searchHistory.value.splice(index, 1)
  saveHistory()
}

function clearHistory() {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空所有搜索历史吗？',
    success(res) {
      if (res.confirm) {
        searchHistory.value = []
        saveHistory()
      }
    },
  })
}

// ---- Mock Data ----
const mockSchoolStats: SchoolStat[] = [
  { name: '北京大学', totalExpose: 312, admitCount: 198, transferCount: 28, avgScore: 385 },
  { name: '清华大学', totalExpose: 289, admitCount: 176, transferCount: 22, avgScore: 402 },
  { name: '复旦大学', totalExpose: 234, admitCount: 156, transferCount: 45, avgScore: 370 },
  { name: '中国人民大学', totalExpose: 198, admitCount: 132, transferCount: 38, avgScore: 362 },
  { name: '浙江大学', totalExpose: 276, admitCount: 168, transferCount: 52, avgScore: 358 },
  { name: '南京大学', totalExpose: 187, admitCount: 124, transferCount: 33, avgScore: 354 },
  { name: '武汉大学', totalExpose: 215, admitCount: 145, transferCount: 47, avgScore: 342 },
  { name: '四川大学', totalExpose: 163, admitCount: 108, transferCount: 41, avgScore: 335 },
]

const mockExposeResults: ExposeResult[] = [
  { id: 'e1', school: '北京大学', major: '计算机科学', year: 2025, totalScore: 398, result: 'admitted', createdAt: '2025-03-10T14:20:00Z' },
  { id: 'e2', school: '清华大学', major: '软件工程', year: 2025, totalScore: 412, result: 'admitted', createdAt: '2025-03-08T09:15:00Z' },
  { id: 'e3', school: '复旦大学', major: '经济学', year: 2024, totalScore: 365, result: 'rejected', createdAt: '2025-02-25T16:45:00Z' },
  { id: 'e4', school: '浙江大学', major: '金融学', year: 2025, totalScore: 340, result: 'admitted', createdAt: '2025-03-12T11:30:00Z' },
  { id: 'e5', school: '中国人民大学', major: '法学', year: 2024, totalScore: 375, result: 'admitted', createdAt: '2025-01-18T08:00:00Z' },
  { id: 'e6', school: '南京大学', major: '教育学', year: 2025, totalScore: 352, result: 'pending', createdAt: '2025-03-14T20:10:00Z' },
  { id: 'e7', school: '武汉大学', major: '新闻传播', year: 2025, totalScore: 348, result: 'admitted', createdAt: '2025-03-11T15:00:00Z' },
  { id: 'e8', school: '四川大学', major: '临床医学', year: 2024, totalScore: 328, result: 'admitted', createdAt: '2025-02-20T10:00:00Z' },
  { id: 'e9', school: '北京大学', major: '金融学', year: 2025, totalScore: 390, result: 'admitted', createdAt: '2025-03-05T12:00:00Z' },
  { id: 'e10', school: '清华大学', major: '电子工程', year: 2025, totalScore: 405, result: 'admitted', createdAt: '2025-03-07T09:00:00Z' },
]

const mockPostResults: PostResult[] = [
  { id: 'p1', title: '北大计算机考研经验分享', summary: '历时一年备考，分享我的学习路线和心得体会...', author: '考研达人', commentCount: 45, viewCount: 2380 },
  { id: 'p2', title: '2025清华软工上岸复盘', summary: '详细讲述初试复试全过程，希望对大家有帮助...', author: '软工上岸er', commentCount: 78, viewCount: 5620 },
  { id: 'p3', title: '关于复旦经济调剂的一些建议', summary: '调剂成功之后整理了一些心得，希望帮到有需要的人...', author: '调剂成功了', commentCount: 33, viewCount: 1890 },
  { id: 'p4', title: '浙大金融录取线有多高？', summary: '整理了近几年浙大金融的录取线数据，供参考...', author: '数据控', commentCount: 22, viewCount: 1230 },
  { id: 'p5', title: '人大法学复试流程详解', summary: '刚刚经历完复试，把整个流程记录下来分享给大家...', author: '法学人', commentCount: 54, viewCount: 3450 },
  { id: 'p6', title: '武大新闻传播考研备考经验', summary: '武大新传竞争激烈，分享我的备考方法和资料...', author: '新传小白', commentCount: 41, viewCount: 2100 },
  { id: 'p7', title: '这几所985院校调剂难度比较', summary: '对比了今年几所985的调剂情况，希望对调剂的同学有帮助...', author: '研究生情报局', commentCount: 67, viewCount: 4320 },
  { id: 'p8', title: '考研政治高分秘诀总结', summary: '政治82分，分享我的刷题和背诵技巧...', author: '政治学霸', commentCount: 89, viewCount: 6780 },
]

const mockProspectusResults: ProspectusResult[] = [
  { id: 'r1', school: '北京大学', year: 2025, date: '2024-09-15' },
  { id: 'r2', school: '清华大学', year: 2025, date: '2024-09-18' },
  { id: 'r3', school: '复旦大学', year: 2025, date: '2024-09-20' },
  { id: 'r4', school: '浙江大学', year: 2025, date: '2024-09-22' },
  { id: 'r5', school: '中国人民大学', year: 2025, date: '2024-09-25' },
]

// ---- Computed: search results ----
const matchedSchool = computed<SchoolStat | null>(() => {
  if (!keyword.value.trim()) return null
  return mockSchoolStats.find(s => s.name === keyword.value.trim()) || null
})

const filteredExposeResults = computed<ExposeResult[]>(() => {
  if (!keyword.value.trim()) return []
  const kw = keyword.value.trim().toLowerCase()
  return mockExposeResults.filter(
    item =>
      item.school.toLowerCase().includes(kw) ||
      item.major.toLowerCase().includes(kw)
  )
})

const filteredPostResults = computed<PostResult[]>(() => {
  if (!keyword.value.trim()) return []
  const kw = keyword.value.trim().toLowerCase()
  return mockPostResults.filter(
    item =>
      item.title.toLowerCase().includes(kw) ||
      item.summary.toLowerCase().includes(kw)
  )
})

const filteredProspectusResults = computed<ProspectusResult[]>(() => {
  if (!keyword.value.trim()) return []
  const kw = keyword.value.trim().toLowerCase()
  return mockProspectusResults.filter(item =>
    item.school.toLowerCase().includes(kw)
  )
})

const totalResultCount = computed(() => {
  return (
    filteredExposeResults.value.length +
    filteredPostResults.value.length +
    filteredProspectusResults.value.length
  )
})

// ---- Actions ----
function onInput() {
  if (!keyword.value.trim()) {
    hasSearched.value = false
  }
}

function handleSearch() {
  const kw = keyword.value.trim()
  if (!kw) return
  addToHistory(kw)
  hasSearched.value = true
  activeTab.value = 'all'
  inputFocused.value = false
}

function clearKeyword() {
  keyword.value = ''
  hasSearched.value = false
  inputFocused.value = true
}

function selectHotTag(tag: string) {
  keyword.value = tag
  handleSearch()
}

function selectHistory(item: string) {
  keyword.value = item
  handleSearch()
}

function handleBack() {
  uni.navigateBack()
}

// ---- Init ----
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight ?? 20

  loadHistory()

  const options = getPageOptions()
  if (options.keyword) {
    keyword.value = decodeURIComponent(options.keyword)
    handleSearch()
  }
})
</script>

<style lang="scss" scoped>
.search-page {
  min-height: 100vh;
  background: #f5f6fa;
  display: flex;
  flex-direction: column;
}

// ---- Search Header ----
.search-header {
  background: #fff;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 100;

  .search-header-inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    padding: 0 16rpx;
    gap: 12rpx;
  }
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 12rpx 8rpx;
  flex-shrink: 0;

  .back-icon {
    font-size: 36rpx;
    color: #333;
  }

  .back-text {
    font-size: 26rpx;
    color: #333;
  }
}

.search-input-wrap {
  flex: 1;
  height: 64rpx;
  background: #f5f6fa;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  position: relative;

  .search-input {
    flex: 1;
    font-size: 28rpx;
    color: #222;
    background: transparent;
    height: 64rpx;
    line-height: 64rpx;
  }

  .clear-btn {
    padding: 8rpx;

    .clear-icon {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.search-placeholder {
  color: #bbb;
  font-size: 28rpx;
}

.search-confirm-btn {
  flex-shrink: 0;
  padding: 12rpx 16rpx;

  .search-confirm-text {
    font-size: 28rpx;
    color: #4f7cff;
    font-weight: 600;
  }
}

// ---- Pre-search Content ----
.pre-search-content {
  flex: 1;
  padding: 24rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #222;
  }
}

.clear-history-btn {
  padding: 8rpx 16rpx;

  .clear-history-text {
    font-size: 24rpx;
    color: #999;
  }
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.hot-tag {
  padding: 12rpx 28rpx;
  background: #fff;
  border-radius: 32rpx;
  border: 1rpx solid #e8eaf0;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);

  .hot-tag-text {
    font-size: 26rpx;
    color: #444;
  }
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.history-item {
  display: flex;
  align-items: center;
  padding: 20rpx 16rpx;
  background: #fff;
  border-radius: 12rpx;
  gap: 16rpx;

  .history-icon {
    font-size: 28rpx;
    color: #bbb;
    flex-shrink: 0;
  }

  .history-text {
    flex: 1;
    font-size: 28rpx;
    color: #444;
  }

  .history-del {
    padding: 8rpx;
    flex-shrink: 0;

    .history-del-icon {
      font-size: 22rpx;
      color: #ccc;
    }
  }
}

// ---- Search Results ----
.search-results {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.result-count-bar {
  background: #fff;
  padding: 16rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .result-count-text {
    font-size: 24rpx;
    color: #999;
  }

  .result-count-num {
    color: #4f7cff;
    font-weight: 600;
  }
}

.result-tabs {
  background: #fff;
  display: flex;
  border-bottom: 1rpx solid #f0f0f0;

  .result-tab {
    flex: 1;
    height: 80rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;

    &.active .result-tab-text {
      color: #4f7cff;
      font-weight: 600;
    }

    .result-tab-text {
      font-size: 26rpx;
      color: #666;
    }

    .result-tab-indicator {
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

.result-scroll {
  flex: 1;
  padding: 16rpx 24rpx;
}

.scroll-bottom-spacer {
  height: 60rpx;
}

// ---- School Stat Card ----
.school-stat-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(79, 124, 255, 0.12);
  border: 1rpx solid #e8eeff;

  .school-stat-header {
    margin-bottom: 24rpx;

    .school-stat-name {
      font-size: 36rpx;
      font-weight: 800;
      color: #222;
    }
  }
}

.school-stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  margin-bottom: 24rpx;

  .stat-grid-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #f5f7ff;
    border-radius: 12rpx;
    padding: 16rpx 8rpx;
    gap: 8rpx;

    .stat-grid-value {
      font-size: 32rpx;
      font-weight: 800;
      color: #4f7cff;
    }

    .stat-grid-label {
      font-size: 20rpx;
      color: #999;
    }
  }
}

.school-stat-footer {
  display: flex;
  justify-content: flex-end;
}

.view-detail-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 12rpx 28rpx;
  background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);
  border-radius: 32rpx;

  .view-detail-text {
    font-size: 24rpx;
    color: #fff;
    font-weight: 600;
  }

  .view-detail-arrow {
    font-size: 28rpx;
    color: #fff;
    font-weight: bold;
  }
}

// ---- Result Section Title ----
.result-section-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
  padding: 0 4rpx;

  .rs-title-text {
    font-size: 28rpx;
    font-weight: 700;
    color: #333;
  }

  .rs-title-count {
    font-size: 22rpx;
    color: #999;
  }
}

// ---- Expose Card ----
.expose-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

  .expose-card-header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;
    flex-wrap: wrap;

    .expose-school {
      font-size: 28rpx;
      font-weight: 700;
      color: #222;
    }

    .expose-major {
      font-size: 24rpx;
      color: #666;
    }

    .expose-year {
      font-size: 22rpx;
      color: #4f7cff;
      background: #eef2ff;
      padding: 4rpx 12rpx;
      border-radius: 20rpx;
    }
  }

  .expose-score-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;

    .expose-score-wrap {
      display: flex;
      align-items: baseline;
      gap: 8rpx;

      .expose-score-label {
        font-size: 22rpx;
        color: #999;
      }

      .expose-score-value {
        font-size: 36rpx;
        font-weight: 800;
        color: #222;
      }
    }

    .expose-result-tag {
      padding: 6rpx 20rpx;
      border-radius: 28rpx;

      .expose-result-text {
        font-size: 22rpx;
        font-weight: 600;
      }

      &.result-admitted {
        background: #f6ffed;
        .expose-result-text { color: #52c41a; }
      }

      &.result-rejected {
        background: #fff1f0;
        .expose-result-text { color: #ff4d4f; }
      }

      &.result-pending {
        background: #fff7e6;
        .expose-result-text { color: #fa8c16; }
      }

      &.result-withdrawn {
        background: #f5f5f5;
        .expose-result-text { color: #999; }
      }
    }
  }

  .expose-card-footer {
    border-top: 1rpx solid #f5f5f5;
    padding-top: 14rpx;

    .expose-time {
      font-size: 22rpx;
      color: #bbb;
    }
  }
}

// ---- Post Card ----
.post-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

  .post-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #222;
    display: block;
    margin-bottom: 12rpx;
  }

  .post-summary {
    font-size: 26rpx;
    color: #666;
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    display: block;
    margin-bottom: 16rpx;
  }

  .post-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1rpx solid #f5f5f5;
    padding-top: 14rpx;

    .post-author {
      font-size: 22rpx;
      color: #999;
    }

    .post-stats {
      display: flex;
      gap: 20rpx;

      .post-stat-item {
        font-size: 22rpx;
        color: #bbb;
      }
    }
  }
}

// ---- Prospectus Card ----
.prospectus-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;

  .prospectus-card-left {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .prospectus-school {
      font-size: 30rpx;
      font-weight: 700;
      color: #222;
    }

    .prospectus-year-badge {
      font-size: 22rpx;
      color: #4f7cff;
      background: #eef2ff;
      padding: 4rpx 12rpx;
      border-radius: 20rpx;
    }
  }

  .prospectus-card-right {
    .prospectus-date {
      font-size: 24rpx;
      color: #999;
    }
  }
}

// ---- Empty State ----
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;
  gap: 16rpx;

  .empty-icon {
    font-size: 80rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
    font-weight: 500;
  }

  .empty-hint {
    font-size: 24rpx;
    color: #bbb;
  }
}
</style>
