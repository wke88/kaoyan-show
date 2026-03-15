<template>
  <view class="info-page">
    <!-- Custom Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-bar__inner">
        <text class="nav-bar__title">考研信息</text>
      </view>
    </view>

    <!-- Sub Tabs -->
    <scroll-view class="sub-tabs" scroll-x :show-scrollbar="false">
      <view class="sub-tabs__inner">
        <view
          v-for="(tab, index) in subTabs"
          :key="index"
          class="sub-tab-item"
          :class="{ 'sub-tab-item--active': activeSubTab === index }"
          @tap="switchSubTab(index)"
        >
          <text class="sub-tab-item__text">{{ tab }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- Content Area -->
    <scroll-view
      class="content-scroll"
      scroll-y
      :refresher-enabled="activeSubTab !== 3"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <!-- 招生简章 Tab -->
      <view v-if="activeSubTab === 0" class="tab-content">
        <view
          v-for="item in prospectusData"
          :key="item.id"
          class="card prospectus-card"
          @tap="handleCardTap(item.schoolName)"
        >
          <view class="card__header">
            <view class="card__title-row">
              <text class="card__school">{{ item.schoolName }}</text>
              <view v-if="item.important" class="badge badge--important">
                <text class="badge__text">重要</text>
              </view>
            </view>
            <view class="card__bookmark" @tap.stop="toggleBookmark(item)">
              <text class="card__bookmark-icon" :class="{ 'card__bookmark-icon--active': item.bookmarked }">
                {{ item.bookmarked ? '★' : '☆' }}
              </text>
            </view>
          </view>
          <view class="card__meta">
            <text class="card__meta-text">{{ item.year }}年招生简章</text>
            <text class="card__meta-text card__meta-text--date">发布：{{ item.publishDate }}</text>
          </view>
        </view>
        <view class="list-footer">
          <text class="list-footer__text">{{ loadMoreText }}</text>
        </view>
      </view>

      <!-- 考研政策 Tab -->
      <view v-if="activeSubTab === 1" class="tab-content">
        <view
          v-for="item in policyData"
          :key="item.id"
          class="card policy-card"
        >
          <view class="card__header">
            <view class="card__title-row">
              <text class="card__title">{{ item.title }}</text>
              <view v-if="item.important" class="badge badge--important">
                <text class="badge__text">重要</text>
              </view>
            </view>
          </view>
          <view class="card__summary">
            <text class="card__summary-text">{{ item.summary }}</text>
          </view>
          <view class="card__meta">
            <text class="card__meta-text card__meta-text--source">{{ item.source }}</text>
            <text class="card__meta-text card__meta-text--date">{{ item.date }}</text>
          </view>
        </view>
        <view class="list-footer">
          <text class="list-footer__text">{{ loadMoreText }}</text>
        </view>
      </view>

      <!-- 调剂信息 Tab -->
      <view v-if="activeSubTab === 2" class="tab-content">
        <!-- Filter Bar -->
        <view class="filter-bar">
          <view
            class="filter-item"
            @tap="showFilter('region')"
          >
            <text class="filter-item__text">{{ selectedRegion || '地区筛选' }}</text>
            <text class="filter-item__arrow">▼</text>
          </view>
          <view class="filter-divider"></view>
          <view
            class="filter-item"
            @tap="showFilter('major')"
          >
            <text class="filter-item__text">{{ selectedMajor || '专业筛选' }}</text>
            <text class="filter-item__arrow">▼</text>
          </view>
          <view class="filter-divider"></view>
          <view
            class="filter-item"
            @tap="showFilter('deadline')"
          >
            <text class="filter-item__text">{{ selectedDeadline || '截止时间' }}</text>
            <text class="filter-item__arrow">▼</text>
          </view>
        </view>
        <view
          v-for="item in transferData"
          :key="item.id"
          class="card transfer-card"
        >
          <view class="card__header">
            <text class="card__school">{{ item.school }}</text>
            <view class="urgency-badge" :class="`urgency-badge--${item.urgency}`">
              <text class="urgency-badge__text">{{ item.urgency === 'high' ? '紧急' : item.urgency === 'medium' ? '较急' : '正常' }}</text>
            </view>
          </view>
          <view class="transfer-card__major">
            <text class="transfer-card__major-text">{{ item.major }}</text>
          </view>
          <view class="transfer-card__info">
            <view class="transfer-card__info-item">
              <text class="transfer-card__info-label">可调剂名额：</text>
              <text class="transfer-card__info-value">{{ item.spots }}人</text>
            </view>
            <view class="transfer-card__info-item">
              <text class="transfer-card__info-label">截止日期：</text>
              <text
                class="transfer-card__info-value"
                :class="{ 'transfer-card__info-value--urgent': item.daysLeft < 3 }"
              >{{ item.deadline }}</text>
              <text v-if="item.daysLeft < 3" class="transfer-card__days-left">仅剩{{ item.daysLeft }}天</text>
            </view>
          </view>
        </view>
        <view class="list-footer">
          <text class="list-footer__text">{{ loadMoreText }}</text>
        </view>
      </view>

      <!-- 考研日历 Tab -->
      <view v-if="activeSubTab === 3" class="tab-content">
        <view class="timeline">
          <view
            v-for="(event, index) in calendarData"
            :key="event.id"
            class="timeline-item"
            :class="{ 'timeline-item--current': event.isCurrent }"
          >
            <!-- Left: dot + line -->
            <view class="timeline-item__left">
              <view
                class="timeline-item__dot"
                :style="{ backgroundColor: getCategoryColor(event.category) }"
              >
                <view v-if="event.isCurrent" class="timeline-item__dot-pulse"></view>
              </view>
              <view
                v-if="index < calendarData.length - 1"
                class="timeline-item__line"
                :style="{ backgroundColor: getCategoryColor(event.category) + '40' }"
              ></view>
            </view>
            <!-- Right: content -->
            <view class="timeline-item__right">
              <view
                class="timeline-item__card"
                :class="{ 'timeline-item__card--current': event.isCurrent }"
              >
                <view class="timeline-item__header">
                  <view
                    class="timeline-item__category-tag"
                    :style="{ backgroundColor: getCategoryColor(event.category) + '20', color: getCategoryColor(event.category) }"
                  >
                    <text>{{ event.category }}</text>
                  </view>
                  <text v-if="event.isCurrent" class="timeline-item__current-label">当前阶段</text>
                </view>
                <text class="timeline-item__title">{{ event.title }}</text>
                <text class="timeline-item__date">{{ event.date }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 备考资料 Tab -->
      <view v-if="activeSubTab === 4" class="tab-content">
        <!-- Filter Chips -->
        <scroll-view class="filter-chips" scroll-x :show-scrollbar="false">
          <view class="filter-chips__inner">
            <view
              v-for="(chip, index) in resourceFilters"
              :key="index"
              class="filter-chip"
              :class="{ 'filter-chip--active': activeResourceFilter === index }"
              @tap="activeResourceFilter = index"
            >
              <text class="filter-chip__text">{{ chip }}</text>
            </view>
          </view>
        </scroll-view>
        <!-- Resource Cards -->
        <view
          v-for="item in filteredResources"
          :key="item.id"
          class="card resource-card"
        >
          <view class="resource-card__header">
            <view
              class="resource-card__type-tag"
              :style="{ backgroundColor: getResourceTypeColor(item.type) + '20', color: getResourceTypeColor(item.type) }"
            >
              <text>{{ item.type }}</text>
            </view>
            <view class="card__bookmark" @tap="toggleResourceFavorite(item)">
              <text class="card__bookmark-icon" :class="{ 'card__bookmark-icon--active': item.favorited }">
                {{ item.favorited ? '★' : '☆' }}
              </text>
            </view>
          </view>
          <text class="resource-card__title">{{ item.title }}</text>
          <text class="resource-card__desc">{{ item.description }}</text>
          <view class="resource-card__stats">
            <text class="resource-card__stat">↓ {{ item.downloadCount }}</text>
            <text class="resource-card__stat">👁 {{ item.viewCount }}</text>
          </view>
        </view>
        <view class="list-footer">
          <text class="list-footer__text">{{ loadMoreText }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// ==================== Types ====================
interface ProspectusItem {
  id: number
  schoolName: string
  year: number
  publishDate: string
  important: boolean
  bookmarked: boolean
}

interface PolicyItem {
  id: number
  title: string
  source: string
  date: string
  important: boolean
  summary: string
}

interface TransferItem {
  id: number
  school: string
  major: string
  spots: number
  deadline: string
  daysLeft: number
  urgency: 'high' | 'medium' | 'low'
}

interface CalendarEvent {
  id: number
  date: string
  title: string
  category: '报名阶段' | '考试阶段' | '复试阶段' | '调剂阶段' | '其他'
  isCurrent: boolean
}

interface ResourceItem {
  id: number
  title: string
  type: '参考书' | '视频课' | '学习笔记' | '历年真题'
  description: string
  downloadCount: number
  viewCount: number
  favorited: boolean
}

// ==================== Tab State ====================
const subTabs = ['招生简章', '考研政策', '调剂信息', '考研日历', '备考资料']
const activeSubTab = ref(0)
const refreshing = ref(false)
const loadMoreText = ref('上拉加载更多')

function switchSubTab(index: number) {
  activeSubTab.value = index
  loadMoreText.value = '上拉加载更多'
}

function onRefresh() {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
    uni.showToast({ title: '刷新成功', icon: 'success' })
  }, 1500)
}

function onLoadMore() {
  if (loadMoreText.value === '没有更多了') return
  loadMoreText.value = '加载中...'
  setTimeout(() => {
    loadMoreText.value = '没有更多了'
  }, 1000)
}

function handleCardTap(name: string) {
  uni.showToast({ title: `预览：${name}`, icon: 'none' })
}

// ==================== 招生简章 Data ====================
const prospectusData = ref<ProspectusItem[]>([
  { id: 1, schoolName: '北京大学', year: 2025, publishDate: '2024-09-10', important: true, bookmarked: false },
  { id: 2, schoolName: '清华大学', year: 2025, publishDate: '2024-09-12', important: true, bookmarked: true },
  { id: 3, schoolName: '复旦大学', year: 2025, publishDate: '2024-09-15', important: false, bookmarked: false },
  { id: 4, schoolName: '上海交通大学', year: 2025, publishDate: '2024-09-18', important: false, bookmarked: false },
  { id: 5, schoolName: '浙江大学', year: 2025, publishDate: '2024-09-20', important: true, bookmarked: false },
  { id: 6, schoolName: '南京大学', year: 2025, publishDate: '2024-09-22', important: false, bookmarked: true },
  { id: 7, schoolName: '武汉大学', year: 2025, publishDate: '2024-09-25', important: false, bookmarked: false },
  { id: 8, schoolName: '中山大学', year: 2025, publishDate: '2024-09-28', important: false, bookmarked: false },
])

function toggleBookmark(item: ProspectusItem) {
  item.bookmarked = !item.bookmarked
  uni.showToast({ title: item.bookmarked ? '收藏成功' : '已取消收藏', icon: 'none' })
}

// ==================== 考研政策 Data ====================
const policyData = ref<PolicyItem[]>([
  {
    id: 1,
    title: '2025年全国硕士研究生招生考试公告',
    source: '教育部',
    date: '2024-09-05',
    important: true,
    summary: '教育部发布2025年考研报名时间安排，网上报名时间为10月5日至10月25日，现场确认时间为11月上旬。',
  },
  {
    id: 2,
    title: '关于做好2025年研究生招生考试报名工作的通知',
    source: '招生办',
    date: '2024-09-10',
    important: true,
    summary: '各高校招生办须严格执行报名资格审查，加强诚信教育，确保考生信息真实有效。',
  },
  {
    id: 3,
    title: '研究生招生差异化管理政策解读',
    source: '教育部',
    date: '2024-09-15',
    important: false,
    summary: '进一步完善学术型与专业型硕士研究生招生比例调整，强调应用型人才培养导向。',
  },
  {
    id: 4,
    title: '2025年考研英语大纲解析',
    source: '教育部考试中心',
    date: '2024-09-20',
    important: false,
    summary: '2025年考研英语一、英语二大纲与上年基本保持一致，词汇量要求英语一5500词，英语二4500词。',
  },
  {
    id: 5,
    title: '关于残疾人参加研究生招生考试的特别说明',
    source: '教育部',
    date: '2024-10-01',
    important: false,
    summary: '符合条件的残疾考生可申请适当的考试便利措施，具体申请流程请咨询各考点。',
  },
])

// ==================== 调剂信息 Data ====================
const selectedRegion = ref('')
const selectedMajor = ref('')
const selectedDeadline = ref('')

function showFilter(type: string) {
  uni.showToast({ title: `筛选：${type}`, icon: 'none' })
}

const transferData = ref<TransferItem[]>([
  { id: 1, school: '湖南大学', major: '计算机科学与技术', spots: 5, deadline: '2025-04-15', daysLeft: 1, urgency: 'high' },
  { id: 2, school: '西南交通大学', major: '软件工程', spots: 8, deadline: '2025-04-17', daysLeft: 3, urgency: 'medium' },
  { id: 3, school: '东北大学', major: '控制科学与工程', spots: 3, deadline: '2025-04-20', daysLeft: 6, urgency: 'low' },
  { id: 4, school: '华南理工大学', major: '电子信息', spots: 12, deadline: '2025-04-22', daysLeft: 8, urgency: 'low' },
  { id: 5, school: '北京航空航天大学', major: '航空宇航科学与技术', spots: 2, deadline: '2025-04-14', daysLeft: 0, urgency: 'high' },
  { id: 6, school: '天津大学', major: '化学工程与技术', spots: 6, deadline: '2025-04-25', daysLeft: 11, urgency: 'low' },
])

// ==================== 考研日历 Data ====================
const calendarData = ref<CalendarEvent[]>([
  { id: 1, date: '2024年10月05日 - 10月25日', title: '网上报名', category: '报名阶段', isCurrent: false },
  { id: 2, date: '2024年11月上旬', title: '现场确认（网上）', category: '报名阶段', isCurrent: false },
  { id: 3, date: '2024年12月下旬', title: '下载准考证', category: '报名阶段', isCurrent: false },
  { id: 4, date: '2024年12月21日 - 12月22日', title: '笔试考试（统考）', category: '考试阶段', isCurrent: false },
  { id: 5, date: '2025年2月中旬', title: '成绩公布', category: '考试阶段', isCurrent: false },
  { id: 6, date: '2025年3月初', title: '国家线公布', category: '考试阶段', isCurrent: false },
  { id: 7, date: '2025年3月中旬 - 4月初', title: '各高校复试', category: '复试阶段', isCurrent: true },
  { id: 8, date: '2025年4月初 - 4月底', title: '调剂系统开放', category: '调剂阶段', isCurrent: false },
  { id: 9, date: '2025年5月底前', title: '拟录取结果公示', category: '其他', isCurrent: false },
  { id: 10, date: '2025年9月', title: '新生报到入学', category: '其他', isCurrent: false },
])

function getCategoryColor(category: string): string {
  const colorMap: Record<string, string> = {
    '报名阶段': '#4F7CFF',
    '考试阶段': '#FF4D4F',
    '复试阶段': '#FF9500',
    '调剂阶段': '#07C160',
    '其他': '#999999',
  }
  return colorMap[category] || '#999999'
}

// ==================== 备考资料 Data ====================
const resourceFilters = ['全部', '参考书', '视频课', '学习笔记', '历年真题']
const activeResourceFilter = ref(0)

const allResources = ref<ResourceItem[]>([
  { id: 1, title: '数学全国联考历年真题（2010-2024）', type: '历年真题', description: '包含数一、数二、数三全部真题及详细解析，配套错题分析手册。', downloadCount: 23400, viewCount: 56800, favorited: false },
  { id: 2, title: '英语一长难句突破视频课', type: '视频课', description: '专注英语一长难句分析与翻译技巧，共32讲，每讲30-45分钟。', downloadCount: 8900, viewCount: 34500, favorited: true },
  { id: 3, title: '政治马克思主义哲学笔记精华版', type: '学习笔记', description: '考研政治马原部分思维导图+重要考点整理，助力快速理解记忆。', downloadCount: 15600, viewCount: 41200, favorited: false },
  { id: 4, title: '《高等数学》（同济第七版）', type: '参考书', description: '考研数学必备参考书，附有课后习题全解，适合系统复习基础。', downloadCount: 31200, viewCount: 72300, favorited: true },
  { id: 5, title: '专业课计算机网络408真题解析', type: '历年真题', description: '计算机联考408网络部分历年真题汇总，含2024年最新试题。', downloadCount: 19800, viewCount: 48900, favorited: false },
  { id: 6, title: '考研英语写作模板+高分范文30篇', type: '学习笔记', description: '大小作文通用模板及高分范文，涵盖图表类、社会现象类等常见题型。', downloadCount: 27600, viewCount: 63400, favorited: false },
  { id: 7, title: '线性代数全程视频课（基础+强化）', type: '视频课', description: '从零基础到考研级别，详解行列式、矩阵、向量空间等核心考点。', downloadCount: 11300, viewCount: 29600, favorited: false },
  { id: 8, title: '政治近代史纲要知识点总结', type: '学习笔记', description: '史纲历史脉络梳理，重要事件时间轴，适合冲刺阶段快速复习。', downloadCount: 9700, viewCount: 23800, favorited: false },
])

const filteredResources = computed(() => {
  if (activeResourceFilter.value === 0) return allResources.value
  const typeMap = ['全部', '参考书', '视频课', '学习笔记', '历年真题']
  const targetType = typeMap[activeResourceFilter.value]
  return allResources.value.filter(r => r.type === targetType)
})

function getResourceTypeColor(type: string): string {
  const colorMap: Record<string, string> = {
    '参考书': '#4F7CFF',
    '视频课': '#FF9500',
    '学习笔记': '#07C160',
    '历年真题': '#FF4D4F',
  }
  return colorMap[type] || '#999999'
}

function toggleResourceFavorite(item: ResourceItem) {
  item.favorited = !item.favorited
  uni.showToast({ title: item.favorited ? '收藏成功' : '已取消收藏', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.info-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f6fa;
}

// ==================== Nav Bar ====================
.nav-bar {
  background-color: #ffffff;
  padding-top: var(--status-bar-height, 44rpx);

  &__inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #1a1a2e;
  }
}

// ==================== Sub Tabs ====================
.sub-tabs {
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
  white-space: nowrap;

  &__inner {
    display: flex;
    padding: 0 20rpx;
  }
}

.sub-tab-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 24rpx 20rpx;
  position: relative;
  flex-shrink: 0;

  &__text {
    font-size: 28rpx;
    color: #666666;
  }

  &--active {
    .sub-tab-item__text {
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
      background-color: #4F7CFF;
      border-radius: 3rpx;
    }
  }
}

// ==================== Content Scroll ====================
.content-scroll {
  flex: 1;
  overflow: hidden;
}

.tab-content {
  padding: 20rpx 24rpx;
}

// ==================== Cards ====================
.card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);

  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__title-row {
    display: flex;
    align-items: center;
    flex: 1;
    gap: 12rpx;
  }

  &__school {
    font-size: 30rpx;
    font-weight: 600;
    color: #1a1a2e;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: #1a1a2e;
    flex: 1;
    line-height: 1.5;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  &__meta-text {
    font-size: 24rpx;
    color: #999999;

    &--date {
      color: #bbbbbb;
    }

    &--source {
      color: #4F7CFF;
      font-weight: 500;
    }
  }

  &__summary {
    margin-bottom: 16rpx;
  }

  &__summary-text {
    font-size: 26rpx;
    color: #666666;
    line-height: 1.6;
  }

  &__bookmark {
    padding: 4rpx 8rpx;
  }

  &__bookmark-icon {
    font-size: 40rpx;
    color: #cccccc;

    &--active {
      color: #FFB800;
    }
  }
}

// ==================== Badge ====================
.badge {
  border-radius: 8rpx;
  padding: 4rpx 12rpx;
  flex-shrink: 0;

  &--important {
    background-color: #fff1f0;

    .badge__text {
      font-size: 20rpx;
      color: #FF4D4F;
      font-weight: 600;
    }
  }
}

// ==================== Filter Bar (调剂) ====================
.filter-bar {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 0 8rpx;
  margin-bottom: 20rpx;
  height: 88rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.filter-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 100%;

  &__text {
    font-size: 26rpx;
    color: #333333;
  }

  &__arrow {
    font-size: 18rpx;
    color: #999999;
  }
}

.filter-divider {
  width: 1rpx;
  height: 40rpx;
  background-color: #f0f0f0;
}

// ==================== Transfer Card ====================
.transfer-card {
  &__major {
    margin-bottom: 16rpx;
  }

  &__major-text {
    font-size: 26rpx;
    color: #555555;
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__info-item {
    display: flex;
    align-items: center;
    gap: 4rpx;
  }

  &__info-label {
    font-size: 24rpx;
    color: #999999;
  }

  &__info-value {
    font-size: 24rpx;
    color: #333333;

    &--urgent {
      color: #FF4D4F;
      font-weight: 600;
    }
  }

  &__days-left {
    font-size: 22rpx;
    color: #FF4D4F;
    background-color: #fff1f0;
    padding: 2rpx 10rpx;
    border-radius: 20rpx;
    margin-left: 8rpx;
  }
}

.urgency-badge {
  border-radius: 12rpx;
  padding: 6rpx 16rpx;
  flex-shrink: 0;

  &__text {
    font-size: 22rpx;
    font-weight: 600;
  }

  &--high {
    background-color: #fff1f0;
    .urgency-badge__text { color: #FF4D4F; }
  }

  &--medium {
    background-color: #fff7e6;
    .urgency-badge__text { color: #FF9500; }
  }

  &--low {
    background-color: #f6ffed;
    .urgency-badge__text { color: #52c41a; }
  }
}

// ==================== Timeline ====================
.timeline {
  padding: 10rpx 0;
}

.timeline-item {
  display: flex;
  gap: 20rpx;
  min-height: 120rpx;

  &__left {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 36rpx;
    flex-shrink: 0;
    padding-top: 24rpx;
  }

  &__dot {
    width: 24rpx;
    height: 24rpx;
    border-radius: 50%;
    position: relative;
    z-index: 1;
    flex-shrink: 0;
  }

  &__dot-pulse {
    position: absolute;
    top: -8rpx;
    left: -8rpx;
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    background-color: rgba(255, 149, 0, 0.3);
    animation: pulse 2s infinite;
  }

  &__line {
    flex: 1;
    width: 4rpx;
    margin-top: 8rpx;
    min-height: 40rpx;
    border-radius: 2rpx;
  }

  &__right {
    flex: 1;
    padding-bottom: 24rpx;
  }

  &__card {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 20rpx 24rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);

    &--current {
      border: 2rpx solid #FF9500;
    }
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 8rpx;
  }

  &__category-tag {
    font-size: 20rpx;
    padding: 4rpx 12rpx;
    border-radius: 20rpx;
    font-weight: 500;
  }

  &__current-label {
    font-size: 20rpx;
    color: #FF9500;
    background-color: #fff7e6;
    padding: 4rpx 12rpx;
    border-radius: 20rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: #1a1a2e;
    margin-bottom: 4rpx;
    display: block;
  }

  &__date {
    font-size: 24rpx;
    color: #999999;
    display: block;
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50% { transform: scale(1.3); opacity: 0.3; }
}

// ==================== Filter Chips ====================
.filter-chips {
  white-space: nowrap;
  margin-bottom: 20rpx;

  &__inner {
    display: flex;
    gap: 16rpx;
    padding: 4rpx 4rpx 8rpx;
  }
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  padding: 12rpx 28rpx;
  border-radius: 40rpx;
  background-color: #ffffff;
  border: 2rpx solid #e8e8e8;
  flex-shrink: 0;

  &__text {
    font-size: 26rpx;
    color: #666666;
  }

  &--active {
    background-color: #4F7CFF;
    border-color: #4F7CFF;

    .filter-chip__text {
      color: #ffffff;
      font-weight: 500;
    }
  }
}

// ==================== Resource Card ====================
.resource-card {
  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__type-tag {
    font-size: 22rpx;
    padding: 6rpx 16rpx;
    border-radius: 8rpx;
    font-weight: 500;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1a1a2e;
    margin-bottom: 10rpx;
    display: block;
  }

  &__desc {
    font-size: 26rpx;
    color: #666666;
    line-height: 1.6;
    margin-bottom: 16rpx;
    display: block;
  }

  &__stats {
    display: flex;
    gap: 24rpx;
  }

  &__stat {
    font-size: 24rpx;
    color: #999999;
  }
}

// ==================== List Footer ====================
.list-footer {
  padding: 30rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;

  &__text {
    font-size: 24rpx;
    color: #bbbbbb;
  }
}
</style>
