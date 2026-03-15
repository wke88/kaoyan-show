<template>
  <view class="community-page">
    <!-- Custom Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-bar__inner">
        <text class="nav-bar__title">考研社区</text>
      </view>
    </view>

    <!-- Top Tabs -->
    <view class="top-tabs">
      <view
        v-for="(tab, index) in topTabs"
        :key="index"
        class="top-tab-item"
        :class="{ 'top-tab-item--active': activeTab === index }"
        @tap="switchTab(index)"
      >
        <text class="top-tab-item__text">{{ tab }}</text>
      </view>
    </view>

    <!-- Topic Tags -->
    <scroll-view class="topic-tags" scroll-x :show-scrollbar="false">
      <view class="topic-tags__inner">
        <view
          v-for="(tag, index) in topicTags"
          :key="index"
          class="topic-tag"
          :class="{ 'topic-tag--active': activeTopicTag === index }"
          @tap="switchTopicTag(index)"
        >
          <text class="topic-tag__text">{{ tag }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- Content Scroll -->
    <scroll-view
      class="content-scroll"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <!-- People Ranking Top3 (only in 发现 tab) -->
      <view v-if="activeTab === 0" class="ranking-banner">
        <view class="ranking-banner__header">
          <text class="ranking-banner__title">本周达人榜</text>
          <text class="ranking-banner__more">查看更多 ›</text>
        </view>
        <view class="ranking-banner__list">
          <view
            v-for="(person, index) in rankingData"
            :key="person.id"
            class="ranking-item"
          >
            <view class="ranking-item__rank" :class="`ranking-item__rank--${index + 1}`">
              <text class="ranking-item__rank-text">{{ index + 1 }}</text>
            </view>
            <view class="ranking-item__avatar" :style="{ backgroundColor: person.avatarColor }">
              <text class="ranking-item__avatar-text">{{ person.name[0] }}</text>
            </view>
            <text class="ranking-item__name">{{ person.name }}</text>
            <text class="ranking-item__score">{{ person.score }}热度</text>
          </view>
        </view>
      </view>

      <!-- Post List -->
      <view class="post-list">
        <view
          v-for="post in displayedPosts"
          :key="post.id"
          class="post-card"
          @tap="goToDetail(post.id)"
        >
          <!-- Featured Badge -->
          <view v-if="post.featured" class="post-card__featured-badge">
            <text class="post-card__featured-text">精选</text>
          </view>

          <!-- Author Info -->
          <view class="post-card__author">
            <view class="post-card__avatar" :style="{ backgroundColor: post.authorColor }">
              <text class="post-card__avatar-text">{{ post.authorName[0] }}</text>
            </view>
            <view class="post-card__author-info">
              <text class="post-card__author-name">{{ post.authorName }}</text>
              <text class="post-card__time">{{ formatRelativeTime(post.timestamp) }}</text>
            </view>
          </view>

          <!-- Post Content -->
          <text class="post-card__title">{{ post.title }}</text>
          <text class="post-card__summary">{{ post.summary }}</text>

          <!-- Topic Tags -->
          <view class="post-card__tags">
            <view
              v-for="(tag, ti) in post.tags"
              :key="ti"
              class="post-card__tag"
            >
              <text class="post-card__tag-text"># {{ tag }}</text>
            </view>
          </view>

          <!-- Stats Bar -->
          <view class="post-card__stats">
            <view class="post-card__stats-left">
              <text class="post-card__stat">👁 {{ formatCount(post.viewCount) }}</text>
              <text class="post-card__stat">💬 {{ formatCount(post.commentCount) }}</text>
            </view>
            <view
              class="post-card__like-btn"
              :class="{ 'post-card__like-btn--liked': post.liked }"
              @tap.stop="toggleLike(post)"
            >
              <text class="post-card__like-icon">❤️</text>
              <text class="post-card__like-count">{{ formatCount(post.likeCount) }}</text>
            </view>
          </view>
        </view>

        <!-- Load More -->
        <view class="list-footer">
          <text class="list-footer__text">{{ loadMoreText }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- Floating Action Button -->
    <view class="fab" @tap="goToCreate">
      <text class="fab__icon">+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// NOTE: In a real project these would be imported from @/utils/common
// import { navigateToPostDetail, navigateToCreateExpose } from '@/utils/common'
// import { formatRelativeTime } from '@/utils/common'

// ==================== Types ====================
interface Post {
  id: number
  authorName: string
  authorColor: string
  timestamp: number
  title: string
  summary: string
  tags: string[]
  likeCount: number
  commentCount: number
  viewCount: number
  featured: boolean
  liked: boolean
}

interface RankingPerson {
  id: number
  name: string
  avatarColor: string
  score: number
}

// ==================== Tab State ====================
const topTabs = ['发现', '热门', '点评']
const activeTab = ref(0)
const refreshing = ref(false)
const loadMoreText = ref('上拉加载更多')

function switchTab(index: number) {
  activeTab.value = index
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

// ==================== Topic Tags ====================
const topicTags = ['全部', '院校选择', '复试经验', '备考避坑', '调剂攻略', '上岸晒分', '考研日记']
const activeTopicTag = ref(0)

function switchTopicTag(index: number) {
  activeTopicTag.value = index
}

// ==================== Ranking ====================
const rankingData = ref<RankingPerson[]>([
  { id: 1, name: '林晓晨', avatarColor: '#4F7CFF', score: 12800 },
  { id: 2, name: '张梦瑶', avatarColor: '#FF9500', score: 9600 },
  { id: 3, name: '陈建国', avatarColor: '#07C160', score: 7200 },
])

// ==================== Mock Posts ====================
const now = Date.now()
const ONE_HOUR = 3600000
const ONE_DAY = 86400000

const allPosts = ref<Post[]>([
  {
    id: 1,
    authorName: '林晓晨',
    authorColor: '#4F7CFF',
    timestamp: now - ONE_HOUR * 2,
    title: '北大法学院复试全流程分享，附心态调整方法',
    summary: '刚刚结束北大法学院的复试，整个过程下来心跳加速但结果还不错。把全部流程分享给大家，希望对备考的同学有帮助……',
    tags: ['复试经验', '院校选择'],
    likeCount: 1823,
    commentCount: 346,
    viewCount: 28400,
    featured: true,
    liked: false,
  },
  {
    id: 2,
    authorName: '张梦瑶',
    authorColor: '#FF9500',
    timestamp: now - ONE_HOUR * 5,
    title: '25考研数学满分经验贴！这些坑我帮你踩完了',
    summary: '很多同学问我数学是怎么学的，今天来一个完整复盘。我从大三下学期开始备考，历时14个月，最终数学一拿到了满分150……',
    tags: ['备考避坑', '考研日记'],
    likeCount: 5642,
    commentCount: 892,
    viewCount: 87600,
    featured: true,
    liked: true,
  },
  {
    id: 3,
    authorName: '王浩然',
    authorColor: '#FF4D4F',
    timestamp: now - ONE_HOUR * 8,
    title: '调剂成功！二本上岸211，详细调剂攻略分享',
    summary: '初试成绩出来以后发现过了国家线但学校线差了一点，开始走调剂。整个调剂过程真的太煎熬了，好在最终上岸……',
    tags: ['调剂攻略'],
    likeCount: 3218,
    commentCount: 567,
    viewCount: 54300,
    featured: false,
    liked: false,
  },
  {
    id: 4,
    authorName: '苏婉儿',
    authorColor: '#07C160',
    timestamp: now - ONE_DAY,
    title: '【上岸晒分】清华计算机 421分！备考900天总结',
    summary: '政治73，英语一82，数学一146，专业课120，总分421！说实话自己都没想到能考这么高，把我的备考历程详细记录……',
    tags: ['上岸晒分', '备考避坑'],
    likeCount: 8934,
    commentCount: 1243,
    viewCount: 145600,
    featured: true,
    liked: false,
  },
  {
    id: 5,
    authorName: '陈建国',
    authorColor: '#9B59B6',
    timestamp: now - ONE_DAY * 2,
    title: '院校选择避坑指南：这几个学校报录比数据让我看清楚了',
    summary: '很多同学选学校只看排名，完全忽略了报录比这个重要指标。我整理了近三年报录比数据，帮你看清哪些院校性价比高……',
    tags: ['院校选择', '备考避坑'],
    likeCount: 2756,
    commentCount: 423,
    viewCount: 41200,
    featured: false,
    liked: false,
  },
  {
    id: 6,
    authorName: '刘思远',
    authorColor: '#E67E22',
    timestamp: now - ONE_DAY * 2,
    title: '考研英语阅读专项突破：我用这个方法从50到80',
    summary: '英语阅读是考研英语里拉分最大的部分，我一开始做阅读错率极高，后来通过系统训练逐步提升，分享一下我的方法……',
    tags: ['备考避坑', '考研日记'],
    likeCount: 1987,
    commentCount: 312,
    viewCount: 35600,
    featured: false,
    liked: false,
  },
  {
    id: 7,
    authorName: '赵欣欣',
    authorColor: '#1ABC9C',
    timestamp: now - ONE_DAY * 3,
    title: '浙大软件工程复试题目整理（2024最新）',
    summary: '参加了浙大软院的复试，把记得的题目都整理下来了，包括笔试和面试题，希望对后来的同学有参考价值……',
    tags: ['复试经验', '院校选择'],
    likeCount: 3621,
    commentCount: 587,
    viewCount: 62400,
    featured: true,
    liked: false,
  },
  {
    id: 8,
    authorName: '冯小宇',
    authorColor: '#E74C3C',
    timestamp: now - ONE_DAY * 4,
    title: '二战上岸！跌倒再爬起来的考研经历',
    summary: '一战失败之后我整整消沉了两个月，但最终还是决定二战。这次备考我改变了很多策略，也调整了心态……',
    tags: ['考研日记', '备考避坑'],
    likeCount: 4523,
    commentCount: 678,
    viewCount: 78900,
    featured: true,
    liked: true,
  },
  {
    id: 9,
    authorName: '孙梓涵',
    authorColor: '#3498DB',
    timestamp: now - ONE_DAY * 5,
    title: '跨专业考研从零开始，计算机408备考经验',
    summary: '本科是管理学，跨考计算机408，说实话一开始真的零基础，花了差不多半年时间把408四门课全部系统学习……',
    tags: ['备考避坑', '院校选择'],
    likeCount: 2189,
    commentCount: 345,
    viewCount: 38700,
    featured: false,
    liked: false,
  },
  {
    id: 10,
    authorName: '吴雅琳',
    authorColor: '#8E44AD',
    timestamp: now - ONE_DAY * 6,
    title: '政治后期冲刺攻略：30天从60到80',
    summary: '很多同学政治都是到了10月份才开始认真复习，30天时间够不够用？答案是完全够，关键是要用对方法……',
    tags: ['备考避坑', '考研日记'],
    likeCount: 1654,
    commentCount: 287,
    viewCount: 29800,
    featured: false,
    liked: false,
  },
  {
    id: 11,
    authorName: '黄子轩',
    authorColor: '#27AE60',
    timestamp: now - ONE_DAY * 7,
    title: '中科院复试避坑！这些问题面试官必问',
    summary: '中科院的复试跟普通高校不太一样，导师制度、课题介绍、英文问答……把我遇到的坑都总结出来了……',
    tags: ['复试经验', '院校选择'],
    likeCount: 2876,
    commentCount: 412,
    viewCount: 51200,
    featured: false,
    liked: false,
  },
  {
    id: 12,
    authorName: '周思琦',
    authorColor: '#F39C12',
    timestamp: now - ONE_DAY * 8,
    title: '上岸985经济学！初试390+复试逆袭经验',
    summary: '初试排名不太好，复试逆袭成功的案例。主要跟大家分享一下复试阶段如何准备，以及面试时的表达技巧……',
    tags: ['上岸晒分', '复试经验'],
    likeCount: 3345,
    commentCount: 543,
    viewCount: 67800,
    featured: true,
    liked: false,
  },
])

// ==================== Computed: displayedPosts ====================
const displayedPosts = computed(() => {
  let posts = [...allPosts.value]

  // Filter by topic tag
  if (activeTopicTag.value > 0) {
    const tag = topicTags[activeTopicTag.value]
    posts = posts.filter(p => p.tags.includes(tag))
  }

  // Filter/sort by tab
  if (activeTab.value === 0) {
    // 发现: time desc
    posts = posts.sort((a, b) => b.timestamp - a.timestamp)
  } else if (activeTab.value === 1) {
    // 热门: sort by likes
    posts = posts.sort((a, b) => b.likeCount - a.likeCount)
  } else if (activeTab.value === 2) {
    // 点评: only 院校选择 or 复试经验
    posts = posts.filter(p => p.tags.includes('院校选择') || p.tags.includes('复试经验'))
    posts = posts.sort((a, b) => b.timestamp - a.timestamp)
  }

  return posts
})

// ==================== Actions ====================
function toggleLike(post: Post) {
  if (post.liked) {
    post.liked = false
    post.likeCount--
  } else {
    post.liked = true
    post.likeCount++
  }
}

function goToDetail(id: number) {
  // navigateToPostDetail(id)
  uni.showToast({ title: `帖子详情 #${id}`, icon: 'none' })
}

function goToCreate() {
  // navigateToCreateExpose()
  uni.showToast({ title: '发布帖子', icon: 'none' })
}

// ==================== Helpers ====================
function formatRelativeTime(timestamp: number): string {
  // formatRelativeTime from @/utils/common
  const diff = Date.now() - timestamp
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  const d = new Date(timestamp)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

function formatCount(count: number): string {
  if (count >= 10000) return `${(count / 10000).toFixed(1)}w`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
  return String(count)
}
</script>

<style lang="scss" scoped>
.community-page {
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

// ==================== Top Tabs ====================
.top-tabs {
  display: flex;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
}

.top-tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  position: relative;

  &__text {
    font-size: 30rpx;
    color: #666666;
  }

  &--active {
    .top-tab-item__text {
      color: #4F7CFF;
      font-weight: 600;
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 48rpx;
      height: 6rpx;
      background-color: #4F7CFF;
      border-radius: 3rpx;
    }
  }
}

// ==================== Topic Tags ====================
.topic-tags {
  background-color: #ffffff;
  padding: 0 0 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
  white-space: nowrap;

  &__inner {
    display: flex;
    gap: 16rpx;
    padding: 16rpx 24rpx 0;
  }
}

.topic-tag {
  display: inline-flex;
  align-items: center;
  padding: 10rpx 24rpx;
  border-radius: 40rpx;
  background-color: #f5f6fa;
  flex-shrink: 0;

  &__text {
    font-size: 26rpx;
    color: #666666;
  }

  &--active {
    background-color: #EEF2FF;

    .topic-tag__text {
      color: #4F7CFF;
      font-weight: 600;
    }
  }
}

// ==================== Content Scroll ====================
.content-scroll {
  flex: 1;
  overflow: hidden;
}

// ==================== Ranking Banner ====================
.ranking-banner {
  background-color: #ffffff;
  margin: 20rpx 24rpx 0;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1a1a2e;
  }

  &__more {
    font-size: 24rpx;
    color: #4F7CFF;
  }

  &__list {
    display: flex;
    gap: 0;
  }
}

.ranking-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;

  &__rank {
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #e8e8e8;

    &--1 {
      background: linear-gradient(135deg, #FFD700, #FFA500);
    }
    &--2 {
      background: linear-gradient(135deg, #C0C0C0, #A0A0A0);
    }
    &--3 {
      background: linear-gradient(135deg, #CD7F32, #A0522D);
    }
  }

  &__rank-text {
    font-size: 20rpx;
    font-weight: 700;
    color: #ffffff;
  }

  &__avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__avatar-text {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
  }

  &__name {
    font-size: 24rpx;
    color: #333333;
    font-weight: 500;
  }

  &__score {
    font-size: 22rpx;
    color: #999999;
  }
}

// ==================== Post List ====================
.post-list {
  padding: 20rpx 24rpx;
}

.post-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
  position: relative;
  overflow: hidden;

  &__featured-badge {
    position: absolute;
    top: 0;
    right: 0;
    background: linear-gradient(135deg, #FFB800, #FF8C00);
    padding: 6rpx 20rpx;
    border-bottom-left-radius: 16rpx;
  }

  &__featured-text {
    font-size: 22rpx;
    color: #ffffff;
    font-weight: 600;
  }

  &__author {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 16rpx;
  }

  &__avatar {
    width: 68rpx;
    height: 68rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__avatar-text {
    font-size: 28rpx;
    font-weight: 600;
    color: #ffffff;
  }

  &__author-info {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__author-name {
    font-size: 26rpx;
    font-weight: 600;
    color: #333333;
  }

  &__time {
    font-size: 22rpx;
    color: #bbbbbb;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 700;
    color: #1a1a2e;
    line-height: 1.5;
    margin-bottom: 12rpx;
    display: block;
  }

  &__summary {
    font-size: 26rpx;
    color: #666666;
    line-height: 1.6;
    margin-bottom: 16rpx;
    display: block;
    // 2-line clamp via max-height
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 20rpx;
  }

  &__tag {
    padding: 6rpx 16rpx;
    background-color: #EEF2FF;
    border-radius: 8rpx;
  }

  &__tag-text {
    font-size: 22rpx;
    color: #4F7CFF;
  }

  &__stats {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 20rpx;
    border-top: 1rpx solid #f5f5f5;
  }

  &__stats-left {
    display: flex;
    gap: 24rpx;
  }

  &__stat {
    font-size: 24rpx;
    color: #999999;
  }

  &__like-btn {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 8rpx 20rpx;
    border-radius: 40rpx;
    background-color: #f5f6fa;

    &--liked {
      background-color: #fff1f0;
    }
  }

  &__like-icon {
    font-size: 28rpx;
  }

  &__like-count {
    font-size: 24rpx;
    color: #999999;
  }

  &__like-btn--liked &__like-count {
    color: #FF4D4F;
  }
}

// ==================== Floating Action Button ====================
.fab {
  position: fixed;
  right: 48rpx;
  bottom: calc(140rpx + env(safe-area-inset-bottom, 0rpx));
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4F7CFF, #6B95FF);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 32rpx rgba(79, 124, 255, 0.4);
  z-index: 99;

  &__icon {
    font-size: 56rpx;
    color: #ffffff;
    font-weight: 300;
    line-height: 1;
    margin-top: -4rpx;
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
