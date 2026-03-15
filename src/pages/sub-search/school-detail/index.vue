<template>
  <view class="school-detail-page">
    <!-- Navigation Bar -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-bar-inner">
        <view class="nav-back-btn" @tap="handleBack">
          <text class="nav-back-icon">←</text>
        </view>
        <text class="nav-title">{{ schoolData.name }}</text>
        <view class="nav-placeholder" />
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y>
      <!-- School Header Card -->
      <view class="school-header-card">
        <text class="school-header-name">{{ schoolData.name }}</text>
        <view class="school-badges">
          <view v-for="badge in schoolData.badges" :key="badge" class="school-badge">
            <text class="school-badge-text">{{ badge }}</text>
          </view>
        </view>
        <view class="location-badge">
          <text class="location-icon">◎</text>
          <text class="location-text">{{ schoolData.province }}</text>
        </view>
      </view>

      <!-- 统计概览 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">统计概览</text>
        </view>
        <view class="stats-grid">
          <view class="stats-grid-item">
            <text class="stats-value">{{ schoolData.stats.totalExpose }}</text>
            <text class="stats-label">总爆料数</text>
          </view>
          <view class="stats-grid-item">
            <text class="stats-value">{{ schoolData.stats.admitCount }}</text>
            <text class="stats-label">录取人数</text>
          </view>
          <view class="stats-grid-item">
            <text class="stats-value">{{ schoolData.stats.transferCount }}</text>
            <text class="stats-label">调剂人数</text>
          </view>
          <view class="stats-grid-item">
            <text class="stats-value">{{ schoolData.stats.avgScore }}</text>
            <text class="stats-label">平均总分</text>
          </view>
        </view>
      </view>

      <!-- 历年分数线趋势 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">历年分数线趋势</text>
        </view>
        <view class="bar-chart">
          <view
            v-for="item in schoolData.scoreTrend"
            :key="item.year"
            class="bar-row"
          >
            <text class="bar-year">{{ item.year }}</text>
            <view class="bar-track">
              <view
                class="bar-fill"
                :style="{ width: getBarWidth(item.score, maxTrendScore) }"
              />
            </view>
            <text class="bar-score">{{ item.score }}</text>
          </view>
        </view>
      </view>

      <!-- 专业录取分布 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">专业录取分布</text>
        </view>
        <view class="major-list">
          <view
            v-for="major in schoolData.majorDistribution"
            :key="major.name"
            class="major-item"
          >
            <view class="major-item-header">
              <text class="major-item-name">{{ major.name }}</text>
              <view class="major-item-meta">
                <text class="major-admit-count">录取{{ major.admitCount }}人</text>
                <text class="major-avg-score">均分{{ major.avgScore }}</text>
              </view>
            </view>
            <view class="major-bar-track">
              <view
                class="major-bar-fill"
                :style="{ width: getBarWidth(major.admitCount, maxMajorAdmitCount) }"
              />
            </view>
          </view>
        </view>
      </view>

      <!-- 最新爆料 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">最新爆料</text>
          <view class="view-all-btn" @tap="viewAllExposes">
            <text class="view-all-text">查看全部</text>
            <text class="view-all-arrow">›</text>
          </view>
        </view>
        <view
          v-for="item in latestExposes"
          :key="item.id"
          class="expose-card"
          @tap="navigateToExposeDetail(item.id)"
        >
          <view class="expose-card-header">
            <text class="expose-major">{{ item.major }}</text>
            <text class="expose-year">{{ item.year }}年</text>
            <view class="expose-result-tag" :class="getResultClass(item.result)">
              <text class="expose-result-text">{{ getResultText(item.result) }}</text>
            </view>
          </view>
          <view class="expose-score-row">
            <view class="score-item">
              <text class="score-label">总分</text>
              <text class="score-value score-total">{{ item.totalScore }}</text>
            </view>
            <view v-for="subject in item.subjects" :key="subject.name" class="score-item">
              <text class="score-label">{{ subject.name }}</text>
              <text class="score-value">{{ subject.score }}</text>
            </view>
          </view>
          <view class="expose-card-footer">
            <text class="expose-time">{{ formatRelativeTime(item.createdAt) }}</text>
            <view class="expose-stats">
              <text class="expose-stat">💬 {{ item.commentCount }}</text>
              <text class="expose-stat">👁 {{ item.viewCount }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="bottom-spacer" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  navigateToExposeDetail,
  getResultClass,
  getResultText,
  formatRelativeTime,
  getPageOptions,
} from '@/utils/common'

// ---- Types ----
interface ScoreTrendItem {
  year: number
  score: number
}

interface MajorDistItem {
  name: string
  admitCount: number
  avgScore: number
}

interface SchoolStats {
  totalExpose: number
  admitCount: number
  transferCount: number
  avgScore: number
}

interface SchoolData {
  name: string
  badges: string[]
  province: string
  stats: SchoolStats
  scoreTrend: ScoreTrendItem[]
  majorDistribution: MajorDistItem[]
}

interface SubjectScore {
  name: string
  score: number
}

interface ExposeItem {
  id: string
  school: string
  major: string
  year: number
  totalScore: number
  result: string
  subjects: SubjectScore[]
  commentCount: number
  viewCount: number
  createdAt: string
}

// ---- Status Bar ----
const statusBarHeight = ref(20)

// ---- Mock School Database ----
const mockSchoolDatabase: Record<string, SchoolData> = {
  '北京大学': {
    name: '北京大学',
    badges: ['985', '211', '双一流'],
    province: '北京市',
    stats: { totalExpose: 312, admitCount: 198, transferCount: 28, avgScore: 385 },
    scoreTrend: [
      { year: 2021, score: 368 },
      { year: 2022, score: 375 },
      { year: 2023, score: 381 },
      { year: 2024, score: 383 },
      { year: 2025, score: 390 },
    ],
    majorDistribution: [
      { name: '计算机科学', admitCount: 42, avgScore: 398 },
      { name: '经济学', admitCount: 38, avgScore: 385 },
      { name: '法学', admitCount: 31, avgScore: 379 },
      { name: '新闻传播', admitCount: 26, avgScore: 371 },
      { name: '金融学', admitCount: 35, avgScore: 388 },
    ],
  },
  '清华大学': {
    name: '清华大学',
    badges: ['985', '211', '双一流'],
    province: '北京市',
    stats: { totalExpose: 289, admitCount: 176, transferCount: 22, avgScore: 402 },
    scoreTrend: [
      { year: 2021, score: 380 },
      { year: 2022, score: 390 },
      { year: 2023, score: 396 },
      { year: 2024, score: 400 },
      { year: 2025, score: 408 },
    ],
    majorDistribution: [
      { name: '软件工程', admitCount: 38, avgScore: 412 },
      { name: '电子工程', admitCount: 35, avgScore: 405 },
      { name: '建筑学', admitCount: 22, avgScore: 390 },
      { name: '工程管理', admitCount: 28, avgScore: 388 },
      { name: '经济管理', admitCount: 32, avgScore: 396 },
    ],
  },
  '复旦大学': {
    name: '复旦大学',
    badges: ['985', '211', '双一流'],
    province: '上海市',
    stats: { totalExpose: 234, admitCount: 156, transferCount: 45, avgScore: 370 },
    scoreTrend: [
      { year: 2021, score: 352 },
      { year: 2022, score: 358 },
      { year: 2023, score: 363 },
      { year: 2024, score: 368 },
      { year: 2025, score: 374 },
    ],
    majorDistribution: [
      { name: '经济学', admitCount: 36, avgScore: 378 },
      { name: '新闻传播', admitCount: 28, avgScore: 368 },
      { name: '医学', admitCount: 24, avgScore: 362 },
      { name: '计算机', admitCount: 31, avgScore: 375 },
      { name: '中文', admitCount: 22, avgScore: 358 },
    ],
  },
  default: {
    name: '院校详情',
    badges: ['985', '211'],
    province: '未知省份',
    stats: { totalExpose: 234, admitCount: 156, transferCount: 45, avgScore: 318 },
    scoreTrend: [
      { year: 2021, score: 300 },
      { year: 2022, score: 308 },
      { year: 2023, score: 312 },
      { year: 2024, score: 316 },
      { year: 2025, score: 322 },
    ],
    majorDistribution: [
      { name: '计算机科学', admitCount: 28, avgScore: 325 },
      { name: '经济学', admitCount: 22, avgScore: 318 },
      { name: '法学', admitCount: 18, avgScore: 312 },
      { name: '管理学', admitCount: 20, avgScore: 310 },
      { name: '文学', admitCount: 15, avgScore: 305 },
    ],
  },
}

// ---- Mock Expose Data ----
const mockExposeData: ExposeItem[] = [
  {
    id: 'e1', school: '北京大学', major: '计算机科学', year: 2025,
    totalScore: 398, result: 'admitted',
    subjects: [{ name: '政治', score: 78 }, { name: '英语', score: 82 }, { name: '数学', score: 142 }, { name: '专业课', score: 96 }],
    commentCount: 32, viewCount: 1280, createdAt: '2025-03-10T14:20:00Z',
  },
  {
    id: 'e9', school: '北京大学', major: '金融学', year: 2025,
    totalScore: 390, result: 'admitted',
    subjects: [{ name: '政治', score: 80 }, { name: '英语', score: 85 }, { name: '数学', score: 132 }, { name: '专业课', score: 93 }],
    commentCount: 18, viewCount: 870, createdAt: '2025-03-05T12:00:00Z',
  },
  {
    id: 'e11', school: '北京大学', major: '法学', year: 2025,
    totalScore: 385, result: 'admitted',
    subjects: [{ name: '政治', score: 88 }, { name: '英语', score: 79 }, { name: '数学', score: 0 }, { name: '专业课', score: 218 }],
    commentCount: 25, viewCount: 1120, createdAt: '2025-03-01T09:00:00Z',
  },
  {
    id: 'e12', school: '北京大学', major: '新闻传播', year: 2024,
    totalScore: 372, result: 'admitted',
    subjects: [{ name: '政治', score: 82 }, { name: '英语', score: 76 }, { name: '数学', score: 0 }, { name: '专业课', score: 214 }],
    commentCount: 14, viewCount: 680, createdAt: '2025-02-15T16:00:00Z',
  },
  {
    id: 'e13', school: '北京大学', major: '经济学', year: 2024,
    totalScore: 380, result: 'rejected',
    subjects: [{ name: '政治', score: 75 }, { name: '英语', score: 78 }, { name: '数学', score: 130 }, { name: '专业课', score: 97 }],
    commentCount: 21, viewCount: 950, createdAt: '2025-02-08T11:00:00Z',
  },
  {
    id: 'e2', school: '清华大学', major: '软件工程', year: 2025,
    totalScore: 412, result: 'admitted',
    subjects: [{ name: '政治', score: 85 }, { name: '英语', score: 90 }, { name: '数学', score: 145 }, { name: '专业课', score: 92 }],
    commentCount: 56, viewCount: 3240, createdAt: '2025-03-08T09:15:00Z',
  },
  {
    id: 'e10', school: '清华大学', major: '电子工程', year: 2025,
    totalScore: 405, result: 'admitted',
    subjects: [{ name: '政治', score: 82 }, { name: '英语', score: 88 }, { name: '数学', score: 148 }, { name: '专业课', score: 87 }],
    commentCount: 43, viewCount: 2680, createdAt: '2025-03-07T09:00:00Z',
  },
  {
    id: 'e3', school: '复旦大学', major: '经济学', year: 2024,
    totalScore: 365, result: 'rejected',
    subjects: [{ name: '政治', score: 72 }, { name: '英语', score: 68 }, { name: '数学', score: 128 }, { name: '专业课', score: 97 }],
    commentCount: 18, viewCount: 870, createdAt: '2025-02-25T16:45:00Z',
  },
]

// ---- State ----
const schoolName = ref('')
const schoolData = ref<SchoolData>(mockSchoolDatabase.default)

const latestExposes = computed<ExposeItem[]>(() => {
  const name = schoolName.value
  const filtered = mockExposeData.filter(e => e.school === name)
  return filtered.slice(0, 5)
})

const maxTrendScore = computed(() => {
  return Math.max(...schoolData.value.scoreTrend.map(item => item.score), 1)
})

const maxMajorAdmitCount = computed(() => {
  return Math.max(...schoolData.value.majorDistribution.map(item => item.admitCount), 1)
})

function getBarWidth(value: number, max: number): string {
  const pct = Math.round((value / max) * 100)
  return `${pct}%`
}

function handleBack() {
  uni.navigateBack()
}

function viewAllExposes() {
  navigateToExposeDetail(schoolName.value)
}

// ---- Init ----
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight ?? 20

  const options = getPageOptions()
  const name = options.name ? decodeURIComponent(options.name) : ''
  schoolName.value = name

  if (name && mockSchoolDatabase[name]) {
    schoolData.value = mockSchoolDatabase[name]
  } else {
    const defaultData = { ...mockSchoolDatabase.default }
    if (name) defaultData.name = name
    schoolData.value = defaultData
  }
})
</script>

<style lang="scss" scoped>
.school-detail-page {
  min-height: 100vh;
  background: #f5f6fa;
  display: flex;
  flex-direction: column;
}

// ---- Navigation Bar ----
.nav-bar {
  background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);
  position: sticky;
  top: 0;
  z-index: 100;

  .nav-bar-inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24rpx;
  }

  .nav-back-btn {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .nav-back-icon {
      font-size: 40rpx;
      color: #fff;
      font-weight: bold;
    }
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #fff;
    flex: 1;
    text-align: center;
  }

  .nav-placeholder {
    width: 64rpx;
  }
}

// ---- Scroll Container ----
.page-scroll {
  flex: 1;
}

// ---- School Header Card ----
.school-header-card {
  background: linear-gradient(135deg, #4f7cff 0%, #6b95ff 100%);
  padding: 40rpx 32rpx 48rpx;
  position: relative;

  .school-header-name {
    font-size: 48rpx;
    font-weight: 800;
    color: #fff;
    display: block;
    margin-bottom: 20rpx;
  }
}

.school-badges {
  display: flex;
  gap: 12rpx;
  margin-bottom: 20rpx;
  flex-wrap: wrap;
}

.school-badge {
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.25);
  border: 1rpx solid rgba(255, 255, 255, 0.4);

  .school-badge-text {
    font-size: 22rpx;
    color: #fff;
    font-weight: 600;
  }
}

.location-badge {
  display: flex;
  align-items: center;
  gap: 8rpx;

  .location-icon {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.85);
  }

  .location-text {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
  }
}

// ---- Section ----
.section {
  margin: 20rpx 24rpx 0;
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #222;
  }
}

.view-all-btn {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 8rpx 16rpx;

  .view-all-text {
    font-size: 24rpx;
    color: #4f7cff;
  }

  .view-all-arrow {
    font-size: 28rpx;
    color: #4f7cff;
    font-weight: bold;
  }
}

// ---- Stats Grid ----
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;

  .stats-grid-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #f5f7ff;
    border-radius: 16rpx;
    padding: 20rpx 8rpx;
    gap: 8rpx;

    .stats-value {
      font-size: 36rpx;
      font-weight: 800;
      color: #4f7cff;
    }

    .stats-label {
      font-size: 20rpx;
      color: #999;
      text-align: center;
    }
  }
}

// ---- Bar Chart ----
.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 16rpx;

  .bar-year {
    font-size: 24rpx;
    color: #666;
    width: 80rpx;
    flex-shrink: 0;
    text-align: right;
  }

  .bar-track {
    flex: 1;
    height: 32rpx;
    background: #f0f2ff;
    border-radius: 16rpx;
    overflow: hidden;

    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #4f7cff 0%, #6b95ff 100%);
      border-radius: 16rpx;
      min-width: 8rpx;
      transition: width 0.3s ease;
    }
  }

  .bar-score {
    font-size: 26rpx;
    font-weight: 700;
    color: #333;
    width: 72rpx;
    flex-shrink: 0;
    text-align: left;
  }
}

// ---- Major Distribution ----
.major-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.major-item {
  .major-item-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10rpx;

    .major-item-name {
      font-size: 26rpx;
      font-weight: 600;
      color: #333;
    }

    .major-item-meta {
      display: flex;
      gap: 16rpx;

      .major-admit-count {
        font-size: 22rpx;
        color: #4f7cff;
      }

      .major-avg-score {
        font-size: 22rpx;
        color: #999;
      }
    }
  }

  .major-bar-track {
    height: 12rpx;
    background: #f0f2ff;
    border-radius: 6rpx;
    overflow: hidden;

    .major-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #4f7cff 0%, #6b95ff 100%);
      border-radius: 6rpx;
      min-width: 6rpx;
      transition: width 0.3s ease;
    }
  }
}

// ---- Expose Card ----
.expose-card {
  background: #f8f9ff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #e8eeff;

  &:last-child {
    margin-bottom: 0;
  }

  .expose-card-header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 16rpx;
    flex-wrap: wrap;

    .expose-major {
      font-size: 26rpx;
      font-weight: 700;
      color: #222;
    }

    .expose-year {
      font-size: 22rpx;
      color: #4f7cff;
      background: #eef2ff;
      padding: 4rpx 12rpx;
      border-radius: 20rpx;
    }

    .expose-result-tag {
      padding: 4rpx 16rpx;
      border-radius: 24rpx;
      margin-left: auto;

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

  .expose-score-row {
    display: flex;
    gap: 16rpx;
    margin-bottom: 16rpx;
    flex-wrap: wrap;

    .score-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: #fff;
      border-radius: 12rpx;
      padding: 12rpx 16rpx;
      gap: 4rpx;
      min-width: 80rpx;

      .score-label {
        font-size: 20rpx;
        color: #999;
      }

      .score-value {
        font-size: 28rpx;
        font-weight: 700;
        color: #333;

        &.score-total {
          color: #4f7cff;
          font-size: 32rpx;
        }
      }
    }
  }

  .expose-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1rpx solid #edf0ff;
    padding-top: 14rpx;

    .expose-time {
      font-size: 22rpx;
      color: #bbb;
    }

    .expose-stats {
      display: flex;
      gap: 20rpx;

      .expose-stat {
        font-size: 22rpx;
        color: #bbb;
      }
    }
  }
}

.bottom-spacer {
  height: 60rpx;
}
</style>
