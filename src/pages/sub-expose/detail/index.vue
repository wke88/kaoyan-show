<template>
  <view class="detail-page">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-back" @tap="handleBack">
        <text class="nav-back-icon">←</text>
        <text class="nav-back-text">返回</text>
      </view>
      <text class="nav-title">爆料详情</text>
      <view class="nav-placeholder" />
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <!-- Main Info Card -->
      <view class="info-card">
        <!-- Header -->
        <view class="card-header">
          <text class="school-name">{{ detail.schoolName }}</text>
          <view class="header-sub">
            <text class="major-name">{{ detail.majorName }}</text>
            <text class="year-text">{{ detail.year }}年</text>
          </view>
        </view>

        <!-- Tags -->
        <view class="tags-row">
          <text class="type-tag" :class="getTypeTagClass(detail.exposeType)">
            {{ getTypeText(detail.exposeType) }}
          </text>
          <text class="result-tag" :class="getResultClass(detail.result)">
            {{ getResultText(detail.result) }}
          </text>
        </view>

        <!-- Total Score -->
        <view v-if="detail.totalScore" class="score-section">
          <text class="score-label">总分</text>
          <text class="score-value">{{ detail.totalScore }}</text>
        </view>

        <!-- Subject Scores Grid -->
        <view v-if="detail.subjectScores" class="subjects-grid">
          <view
            v-for="subject in detail.subjectScores"
            :key="subject.name"
            class="subject-item"
          >
            <text class="subject-name">{{ subject.name }}</text>
            <text class="subject-score">{{ subject.score }}</text>
          </view>
        </view>

        <view class="divider" />

        <!-- Retest Section -->
        <view v-if="detail.exposeType === 'retest' && detail.retestDesc" class="section">
          <text class="section-title">复试情况</text>
          <text class="section-content">{{ detail.retestDesc }}</text>
        </view>

        <!-- Remark Section -->
        <view v-if="detail.remark" class="section">
          <text class="section-title">备注 / 经验</text>
          <text class="section-content">{{ detail.remark }}</text>
        </view>
      </view>

      <!-- Credibility Section -->
      <view class="credibility-card">
        <text class="card-title">可信度</text>

        <!-- Stars Display -->
        <view class="stars-row">
          <text
            v-for="i in 5"
            :key="i"
            class="star"
            :class="i <= credibilityStars ? 'star-filled' : 'star-empty'"
          >★</text>
          <text class="credibility-text">{{ credibilityLabel }}</text>
        </view>

        <!-- Vote Buttons -->
        <view class="vote-row">
          <button
            class="vote-btn trust-btn"
            :class="{ active: isTrusted }"
            @tap="handleTrust"
          >
            👍 可信 ({{ trustCount }}人)
          </button>
          <button
            class="vote-btn doubt-btn"
            :class="{ active: isDoubted }"
            @tap="handleDoubt"
          >
            👎 存疑 ({{ doubtCount }}人)
          </button>
        </view>
      </view>

      <!-- Action Bar -->
      <view class="action-bar">
        <button class="action-btn share-btn" @tap="handleShare">
          <text class="action-icon">↑</text>
          <text>分享</text>
        </button>
        <button class="action-btn collect-btn" :class="{ active: isFavorited }" @tap="handleFavorite">
          <text class="action-icon">{{ isFavorited ? '★' : '☆' }}</text>
          <text>{{ isFavorited ? '已收藏' : '收藏' }}</text>
        </button>
      </view>

      <!-- Comments Section -->
      <view class="comments-card">
        <text class="card-title">评论 ({{ commentList.length }})</text>

        <!-- Empty State -->
        <view v-if="commentList.length === 0" class="empty-state">
          <text class="empty-text">暂无评论，快来发表第一条吧~</text>
        </view>

        <!-- Comment List -->
        <view
          v-for="comment in commentList"
          :key="comment.id"
          class="comment-item"
        >
          <view class="avatar-circle">
            <text class="avatar-text">{{ comment.nickname.charAt(0) }}</text>
          </view>
          <view class="comment-body">
            <view class="comment-header">
              <text class="comment-nickname">{{ comment.nickname }}</text>
              <text class="comment-time">{{ formatRelativeTime(comment.createdAt) }}</text>
            </view>
            <text class="comment-content">{{ comment.content }}</text>
          </view>
        </view>

        <!-- Spacer for fixed input -->
        <view class="bottom-spacer" />
      </view>
    </scroll-view>

    <!-- Fixed Bottom Input Bar -->
    <view class="bottom-input-bar">
      <input
        v-model="commentInput"
        class="comment-input"
        placeholder="发表评论..."
        :maxlength="200"
        confirm-type="send"
        @confirm="handleSubmitComment"
      />
      <button class="send-btn" @tap="handleSubmitComment">发送</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  getPageOptions,
  getResultClass,
  getResultText,
  getTypeTagClass,
  getTypeText,
  formatRelativeTime,
} from '@/utils/common'
import { useFavoriteStore } from '@/stores/favorite'
import { useUserStore } from '@/stores/user'

interface SubjectScore {
  name: string
  score: number
}

interface ExposeDetail {
  id: string
  schoolName: string
  majorName: string
  year: number
  exposeType: string
  result: string
  totalScore?: number
  subjectScores?: SubjectScore[]
  retestDesc?: string
  remark?: string
  trustCount: number
  doubtCount: number
}

interface Comment {
  id: string
  nickname: string
  content: string
  createdAt: string
}

const favoriteStore = useFavoriteStore()
const userStore = useUserStore()

const exposeId = ref('')
const detail = ref<ExposeDetail>({
  id: '1',
  schoolName: '北京大学',
  majorName: '计算机科学与技术',
  year: 2024,
  exposeType: 'first',
  result: 'admitted',
  totalScore: 385,
  subjectScores: [
    { name: '政治', score: 72 },
    { name: '英语', score: 78 },
    { name: '数学', score: 135 },
    { name: '专业课', score: 100 },
  ],
  remark: '一战上岸，备考大半年。专业课要多刷真题，数学必须扎实，祝大家都能顺利上岸！',
  trustCount: 28,
  doubtCount: 3,
})

const trustCount = ref(28)
const doubtCount = ref(3)
const userVote = ref<'trust' | 'doubt' | null>(null)

const isTrusted = computed(() => userVote.value === 'trust')
const isDoubted = computed(() => userVote.value === 'doubt')

const credibilityStars = computed(() => {
  const total = trustCount.value + doubtCount.value
  if (total === 0) return 3
  const ratio = trustCount.value / total
  return Math.round(ratio * 5)
})

const credibilityLabel = computed(() => {
  const stars = credibilityStars.value
  if (stars >= 5) return '非常可信'
  if (stars >= 4) return '比较可信'
  if (stars >= 3) return '一般'
  if (stars >= 2) return '存疑'
  return '不可信'
})

const isFavorited = computed(() =>
  favoriteStore.isFavorited(exposeId.value, 'expose')
)

const commentInput = ref('')
const commentList = ref<Comment[]>([
  {
    id: '1',
    nickname: '考研人小李',
    content: '感谢楼主分享，这个分数真的很厉害！',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '2',
    nickname: '学姐在奋斗',
    content: '请问复试笔试考了哪些内容？',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: '3',
    nickname: '备考中的阿强',
    content: '专业课参考书目是哪些？',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: '4',
    nickname: '小白考研ing',
    content: '数学135，好厉害！用了什么教材？',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: '5',
    nickname: '夜深了还在学',
    content: '可信，我也是这个学校，复试线和楼主说的一样。',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
])

function loadDetail(id: string) {
  // Mock data - would be API call in production
  exposeId.value = id || '1'
  trustCount.value = detail.value.trustCount
  doubtCount.value = detail.value.doubtCount
}

function handleBack() {
  uni.navigateBack()
}

function handleTrust() {
  if (!userStore.checkLogin()) return
  if (isTrusted.value) {
    userVote.value = null
    trustCount.value--
  } else {
    if (isDoubted.value) {
      doubtCount.value--
    }
    userVote.value = 'trust'
    trustCount.value++
    uni.showToast({ title: '已标记为可信', icon: 'success' })
  }
}

function handleDoubt() {
  if (!userStore.checkLogin()) return
  if (isDoubted.value) {
    userVote.value = null
    doubtCount.value--
  } else {
    if (isTrusted.value) {
      trustCount.value--
    }
    userVote.value = 'doubt'
    doubtCount.value++
    uni.showToast({ title: '已标记为存疑', icon: 'none' })
  }
}

function handleShare() {
  uni.showShareMenu({ withShareTicket: true })
}

function handleFavorite() {
  if (!userStore.checkLogin()) return
  if (isFavorited.value) {
    favoriteStore.removeFavorite(exposeId.value, 'expose')
    uni.showToast({ title: '已取消收藏', icon: 'none' })
  } else {
    favoriteStore.addFavorite({
      id: exposeId.value,
      type: 'expose',
      title: `${detail.value.schoolName} ${detail.value.majorName}`,
      summary: `${detail.value.year}年 总分${detail.value.totalScore ?? '--'}`,
    })
    uni.showToast({ title: '已收藏', icon: 'success' })
  }
}

function handleSubmitComment() {
  if (!userStore.checkLogin()) return
  const content = commentInput.value.trim()
  if (!content) {
    uni.showToast({ title: '评论内容不能为空', icon: 'none' })
    return
  }
  const newComment: Comment = {
    id: Date.now().toString(),
    nickname: userStore.userInfo?.nickname || '匿名用户',
    content,
    createdAt: new Date().toISOString(),
  }
  commentList.value.unshift(newComment)
  commentInput.value = ''
  uni.showToast({ title: '评论成功', icon: 'success' })
}

onMounted(() => {
  const options = getPageOptions()
  loadDetail(options.id || '1')
})
</script>

<style lang="scss" scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f6fa;
}

// Navigation Bar
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-back {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 0;
}

.nav-back-icon {
  font-size: 36rpx;
  color: #333;
  font-weight: bold;
}

.nav-back-text {
  font-size: 28rpx;
  color: #333;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a1a;
}

.nav-placeholder {
  width: 100rpx;
}

// Scroll Content
.scroll-content {
  flex: 1;
  padding-bottom: 120rpx;
}

// Info Card
.info-card {
  background: #fff;
  margin: 24rpx 24rpx 16rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.card-header {
  margin-bottom: 20rpx;
}

.school-name {
  font-size: 38rpx;
  font-weight: 700;
  color: #1a1a1a;
  display: block;
  margin-bottom: 8rpx;
}

.header-sub {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.major-name {
  font-size: 26rpx;
  color: #666;
}

.year-text {
  font-size: 26rpx;
  color: #999;
}

// Tags
.tags-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.type-tag,
.result-tag {
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.type-tag {
  background-color: #e8f4fd;
  color: #1890ff;

  &.tag-experience { background-color: #e8f4fd; color: #1890ff; }
  &.tag-tips { background-color: #fff7e6; color: #fa8c16; }
  &.tag-question { background-color: #f6ffed; color: #52c41a; }
  &.tag-resource { background-color: #f9f0ff; color: #722ed1; }
  &.tag-complaint { background-color: #fff1f0; color: #f5222d; }
  &.tag-default { background-color: #f5f5f5; color: #666; }
}

.result-tag {
  &.result-admitted { background-color: #f6ffed; color: #52c41a; }
  &.result-rejected { background-color: #fff1f0; color: #f5222d; }
  &.result-pending { background-color: #fff7e6; color: #fa8c16; }
  &.result-withdrawn { background-color: #f5f5f5; color: #999; }
  &.result-unknown { background-color: #f5f5f5; color: #999; }
}

// Score Section
.score-section {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.score-label {
  font-size: 26rpx;
  color: #999;
}

.score-value {
  font-size: 64rpx;
  font-weight: 700;
  color: #1890ff;
  line-height: 1;
}

// Subjects Grid
.subjects-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.subject-item {
  background: #f8f9fa;
  border-radius: 12rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.subject-name {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.subject-score {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

// Divider
.divider {
  height: 1rpx;
  background: #f0f0f0;
  margin: 8rpx 0 24rpx;
}

// Section
.section {
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 12rpx;
}

.section-content {
  font-size: 26rpx;
  color: #666;
  line-height: 1.7;
  display: block;
}

// Credibility Card
.credibility-card {
  background: #fff;
  margin: 0 24rpx 16rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
  display: block;
  margin-bottom: 24rpx;
}

.stars-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 24rpx;
}

.star {
  font-size: 36rpx;

  &.star-filled {
    color: #faad14;
  }

  &.star-empty {
    color: #d9d9d9;
  }
}

.credibility-text {
  font-size: 26rpx;
  color: #666;
  margin-left: 8rpx;
}

.vote-row {
  display: flex;
  gap: 24rpx;
}

.vote-btn {
  flex: 1;
  padding: 20rpx 0;
  border-radius: 12rpx;
  font-size: 26rpx;
  border: none;
  transition: all 0.2s;

  &.trust-btn {
    background: #f6ffed;
    color: #52c41a;

    &.active {
      background: #52c41a;
      color: #fff;
    }
  }

  &.doubt-btn {
    background: #fff1f0;
    color: #f5222d;

    &.active {
      background: #f5222d;
      color: #fff;
    }
  }
}

// Action Bar
.action-bar {
  display: flex;
  gap: 24rpx;
  margin: 0 24rpx 16rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 24rpx 0;
  border-radius: 12rpx;
  font-size: 26rpx;
  border: none;
  background: #fff;
  color: #666;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);

  &.active {
    color: #faad14;
    background: #fffbe6;
  }
}

.action-icon {
  font-size: 32rpx;
}

// Comments Card
.comments-card {
  background: #fff;
  margin: 0 24rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.empty-state {
  padding: 48rpx 0;
  display: flex;
  justify-content: center;
}

.empty-text {
  font-size: 26rpx;
  color: #bbb;
}

.comment-item {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.avatar-circle {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #1890ff, #36cfc9);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.comment-nickname {
  font-size: 26rpx;
  font-weight: 500;
  color: #333;
}

.comment-time {
  font-size: 22rpx;
  color: #bbb;
}

.comment-content {
  font-size: 26rpx;
  color: #555;
  line-height: 1.6;
  display: block;
}

.bottom-spacer {
  height: 40rpx;
}

// Fixed Bottom Input Bar
.bottom-input-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}

.comment-input {
  flex: 1;
  background: #f5f6fa;
  border-radius: 40rpx;
  padding: 16rpx 28rpx;
  font-size: 26rpx;
  color: #333;
  border: none;
}

.send-btn {
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 40rpx;
  padding: 16rpx 32rpx;
  font-size: 26rpx;
  white-space: nowrap;
}
</style>
