<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getPageOptions, formatRelativeTime } from '@/utils/common'
import { useFavoriteStore } from '@/stores/favorite'
import { useUserStore } from '@/stores/user'

// ─── Stores ──────────────────────────────────────────────────────────────────
const favoriteStore = useFavoriteStore()
const userStore = useUserStore()

// ─── Page Options ─────────────────────────────────────────────────────────────
const options = getPageOptions()
const postId = options.id || '1'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Comment {
  id: string
  authorName: string
  authorColor: string
  content: string
  time: string
}

interface PostDetail {
  id: string
  title: string
  content: string[]
  authorName: string
  authorColor: string
  time: string
  tags: string[]
  school: string
  major: string
  viewCount: number
  commentCount: number
  likeCount: number
  hasImages: boolean
  imageCount: number
  imageColors: string[]
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_POSTS: Record<string, PostDetail> = {
  '1': {
    id: '1',
    title: '北京大学信息学院复试经验分享，附完整备考时间线',
    content: [
      '今年终于上岸了北大信息学院，回顾整个备考过程，想把自己的经历分享给大家，希望对学弟学妹有所帮助。',
      '关于初试备考，我从9月开始正式复习，数学用的是张宇全书和660题，英语每天坚持背单词和做阅读，专业课直接啃官方教材和历年真题。',
      '复试准备是最关键的环节，提前联系导师、准备专业英语、模拟面试缺一不可。我在复试前两周每天练习自我介绍和常见问题，最终在面试中表现得比较流畅。',
      '总结一下：坚持最重要，方法其次，心态要稳，祝大家都能上岸！',
    ],
    authorName: '小明同学',
    authorColor: '#4F7CFF',
    time: '2026-03-10T14:30:00Z',
    tags: ['复试经验', '院校选择', '备考避坑'],
    school: '北京大学',
    major: '计算机科学与技术',
    viewCount: 2341,
    commentCount: 87,
    likeCount: 312,
    hasImages: true,
    imageCount: 3,
    imageColors: ['#B3C6FF', '#FFD6A5', '#C3F0D0'],
  },
  '2': {
    id: '2',
    title: '调剂攻略：如何在调剂系统开放后快速锁定目标院校',
    content: [
      '每年调剂季都是最混乱的时候，本文总结了几条实用技巧，帮助大家在调剂中少走弯路。',
      '第一步，在调剂系统开放前就整理好目标院校清单，按意愿排序并提前联系招生老师确认名额。',
      '第二步，调剂系统开放瞬间要抢先投递，同时保持电话畅通，第一时间回复院校的通知。',
    ],
    authorName: '考研老司机',
    authorColor: '#07C160',
    time: '2026-03-08T09:00:00Z',
    tags: ['调剂攻略'],
    school: '',
    major: '',
    viewCount: 5823,
    commentCount: 154,
    likeCount: 876,
    hasImages: false,
    imageCount: 0,
    imageColors: [],
  },
}

function getMockPost(id: string): PostDetail {
  return MOCK_POSTS[id] || MOCK_POSTS['1']
}

const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', authorName: '考研er_张', authorColor: '#4F7CFF', content: '感谢分享！请问复试英文自我介绍大概需要几分钟？', time: '2026-03-10T16:00:00Z' },
  { id: 'c2', authorName: '努力上岸ing', authorColor: '#FF9500', content: '太有用了！收藏了，明年用得上！', time: '2026-03-10T17:30:00Z' },
  { id: 'c3', authorName: '数学146', authorColor: '#8A2BE2', content: '请问你的数学是怎么复习的？张宇和李永乐哪个更适合基础薄弱的人？', time: '2026-03-11T08:15:00Z' },
  { id: 'c4', authorName: '小红同学', authorColor: '#FF4D4F', content: '好详细的分享，建议置顶！', time: '2026-03-11T10:45:00Z' },
  { id: 'c5', authorName: 'CS考研王', authorColor: '#07C160', content: '导师联系的时机很关键，初试结束后就可以开始了。', time: '2026-03-12T09:00:00Z' },
  { id: 'c6', authorName: '备考中的你', authorColor: '#E07B39', content: '想问一下专业课资料在哪里找比较靠谱？', time: '2026-03-13T14:20:00Z' },
]

// ─── State ────────────────────────────────────────────────────────────────────
const post = ref<PostDetail>(getMockPost(postId))
const comments = ref<Comment[]>(MOCK_COMMENTS)
const isLiked = ref(false)
const likeCount = ref(post.value.likeCount)
const commentInput = ref('')

// ─── Computed ─────────────────────────────────────────────────────────────────
const isFavorited = computed(() => favoriteStore.isFavorited(post.value.id, 'post'))

// ─── Lifecycle ────────────────────────────────────────────────────────────────
onMounted(() => {
  uni.setNavigationBarTitle({ title: '帖子详情' })
})

// ─── Handlers ────────────────────────────────────────────────────────────────
function handleBack() {
  uni.navigateBack()
}

function handleToggleLike() {
  if (!userStore.checkLogin()) return
  isLiked.value = !isLiked.value
  likeCount.value += isLiked.value ? 1 : -1
}

function handleToggleFavorite() {
  if (!userStore.checkLogin()) return
  if (isFavorited.value) {
    favoriteStore.removeFavorite(post.value.id, 'post')
  } else {
    favoriteStore.addFavorite({
      id: post.value.id,
      type: 'post',
      title: post.value.title,
      summary: post.value.content[0]?.slice(0, 60) || '',
    })
  }
}

function handleReport() {
  uni.showActionSheet({
    title: '举报原因',
    itemList: ['垃圾广告', '低俗内容', '虚假信息', '侵犯隐私', '其他'],
    success: (res) => {
      uni.showToast({ title: '举报已提交，感谢反馈', icon: 'success' })
    },
  })
}

function handleCommentTap() {
  // Focus input to trigger keyboard
}

function handleSubmitComment() {
  if (!userStore.checkLogin()) return
  const text = commentInput.value.trim()
  if (!text) {
    uni.showToast({ title: '请输入评论内容', icon: 'none' })
    return
  }
  const newComment: Comment = {
    id: `c${Date.now()}`,
    authorName: userStore.userInfo?.nickname || '匿名用户',
    authorColor: '#4F7CFF',
    content: text,
    time: new Date().toISOString(),
  }
  comments.value.unshift(newComment)
  commentInput.value = ''
  uni.showToast({ title: '评论成功', icon: 'success' })
}

function handleReply(comment: Comment) {
  if (!userStore.checkLogin()) return
  uni.showToast({ title: `回复 @${comment.authorName}`, icon: 'none' })
}

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase()
}
</script>

<template>
  <view class="page">
    <!-- ─── Navigation Bar ──────────────────────────────────────────────── -->
    <view class="nav-bar">
      <view class="nav-back" @tap="handleBack">
        <text class="nav-back-arrow">‹</text>
      </view>
      <text class="nav-title">帖子详情</text>
      <view class="nav-placeholder" />
    </view>

    <!-- ─── Scrollable Content ─────────────────────────────────────────── -->
    <scroll-view class="scroll-area" scroll-y>
      <!-- Post Header Card -->
      <view class="card post-header-card">
        <!-- Author row -->
        <view class="author-row">
          <view class="avatar" :style="{ backgroundColor: post.authorColor }">
            <text class="avatar-initial">{{ getInitial(post.authorName) }}</text>
          </view>
          <view class="author-info">
            <text class="author-name">{{ post.authorName }}</text>
            <text class="post-time">{{ formatRelativeTime(post.time) }}</text>
          </view>
        </view>

        <!-- Title -->
        <text class="post-title">{{ post.title }}</text>

        <!-- Tags -->
        <view class="tags-row">
          <text
            v-for="tag in post.tags"
            :key="tag"
            class="tag-chip"
          >{{ tag }}</text>
        </view>

        <!-- School badge -->
        <view v-if="post.school || post.major" class="school-badge">
          <text class="school-badge-icon">🏫</text>
          <text class="school-badge-text">{{ post.school }} · {{ post.major }}</text>
        </view>
      </view>

      <!-- Post Content Area -->
      <view class="card post-content-card">
        <view
          v-for="(para, idx) in post.content"
          :key="idx"
          class="content-paragraph"
        >
          <text class="content-text">{{ para }}</text>
        </view>

        <!-- Image grid -->
        <view v-if="post.hasImages && post.imageCount > 0" class="image-grid" :class="`grid-${post.imageCount}`">
          <view
            v-for="(color, idx) in post.imageColors"
            :key="idx"
            class="image-placeholder"
            :style="{ backgroundColor: color }"
          >
            <text class="image-placeholder-label">图片 {{ idx + 1 }}</text>
          </view>
        </view>
      </view>

      <!-- Stats Bar -->
      <view class="card stats-bar">
        <view class="stat-item">
          <text class="stat-icon">👁</text>
          <text class="stat-value">{{ post.viewCount }}</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item">
          <text class="stat-icon">💬</text>
          <text class="stat-value">{{ post.commentCount }}</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item">
          <text class="stat-icon">❤️</text>
          <text class="stat-value">{{ likeCount }}</text>
        </view>
      </view>

      <!-- Action Buttons Row -->
      <view class="card action-bar">
        <!-- Like -->
        <view class="action-btn" :class="{ 'action-btn--active': isLiked }" @tap="handleToggleLike">
          <text class="action-icon">{{ isLiked ? '❤️' : '🤍' }}</text>
          <text class="action-label" :class="{ 'action-label--liked': isLiked }">{{ likeCount }}</text>
        </view>

        <!-- Favorite -->
        <view class="action-btn" :class="{ 'action-btn--active': isFavorited }" @tap="handleToggleFavorite">
          <text class="action-icon">{{ isFavorited ? '⭐' : '☆' }}</text>
          <text class="action-label" :class="{ 'action-label--faved': isFavorited }">{{ isFavorited ? '已收藏' : '收藏' }}</text>
        </view>

        <!-- Report -->
        <view class="action-btn action-btn--report" @tap="handleReport">
          <text class="action-icon">🚩</text>
          <text class="action-label">举报</text>
        </view>
      </view>

      <!-- Comment Section -->
      <view class="comment-section">
        <!-- Comment count header -->
        <view class="comment-header">
          <text class="comment-title">评论区</text>
          <text class="comment-count">共 {{ comments.length }} 条</text>
        </view>

        <!-- Empty state -->
        <view v-if="comments.length === 0" class="empty-state">
          <text class="empty-text">暂无评论，快来抢沙发吧～</text>
        </view>

        <!-- Comment list -->
        <view v-else class="comment-list">
          <view
            v-for="comment in comments"
            :key="comment.id"
            class="comment-item"
          >
            <view class="comment-avatar" :style="{ backgroundColor: comment.authorColor }">
              <text class="comment-avatar-initial">{{ getInitial(comment.authorName) }}</text>
            </view>
            <view class="comment-body">
              <view class="comment-meta">
                <text class="comment-author">{{ comment.authorName }}</text>
                <text class="comment-time">{{ formatRelativeTime(comment.time) }}</text>
              </view>
              <text class="comment-content">{{ comment.content }}</text>
              <view class="comment-actions">
                <view class="reply-btn" @tap="handleReply(comment)">
                  <text class="reply-btn-text">回复</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- Bottom spacer for fixed bar -->
      <view class="bottom-spacer" />
    </scroll-view>

    <!-- ─── Fixed Bottom Bar ────────────────────────────────────────────── -->
    <view class="bottom-bar safe-area-bottom">
      <view class="comment-input-wrap">
        <input
          v-model="commentInput"
          class="comment-input"
          placeholder="写评论..."
          placeholder-class="comment-input-placeholder"
          @tap="handleCommentTap"
          @confirm="handleSubmitComment"
        />
      </view>
      <view class="send-btn" @tap="handleSubmitComment">
        <text class="send-btn-text">发送</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
// ─── Page Layout ─────────────────────────────────────────────────────────────
.page {
  min-height: 100vh;
  background-color: #F5F6FA;
  display: flex;
  flex-direction: column;
}

// ─── Navigation Bar ───────────────────────────────────────────────────────────
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  padding-top: var(--status-bar-height, 44px);
  padding-bottom: 16rpx;
  padding-left: 16rpx;
  padding-right: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .nav-back {
    width: 80rpx;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .nav-back-arrow {
      font-size: 56rpx;
      color: #333333;
      line-height: 1;
      margin-top: -6rpx;
    }
  }

  .nav-title {
    flex: 1;
    text-align: center;
    font-size: 34rpx;
    font-weight: 600;
    color: #333333;
  }

  .nav-placeholder {
    width: 80rpx;
  }
}

// ─── Scroll Area ──────────────────────────────────────────────────────────────
.scroll-area {
  flex: 1;
  padding-top: calc(var(--status-bar-height, 44px) + 88rpx + 16rpx);
  padding-left: 24rpx;
  padding-right: 24rpx;
}

// ─── Card Base ────────────────────────────────────────────────────────────────
.card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);
}

// ─── Post Header Card ─────────────────────────────────────────────────────────
.post-header-card {
  .author-row {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;

    .avatar {
      width: 72rpx;
      height: 72rpx;
      border-radius: 36rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .avatar-initial {
        font-size: 28rpx;
        font-weight: 600;
        color: #FFFFFF;
      }
    }

    .author-info {
      margin-left: 16rpx;
      display: flex;
      flex-direction: column;

      .author-name {
        font-size: 28rpx;
        font-weight: 600;
        color: #333333;
        line-height: 1.4;
      }

      .post-time {
        font-size: 22rpx;
        color: #999999;
        margin-top: 4rpx;
      }
    }
  }

  .post-title {
    font-size: 36rpx;
    font-weight: 700;
    color: #1A1A1A;
    line-height: 1.5;
    margin-bottom: 20rpx;
    display: block;
  }

  .tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 20rpx;

    .tag-chip {
      display: inline-flex;
      align-items: center;
      padding: 6rpx 20rpx;
      border-radius: 100rpx;
      font-size: 22rpx;
      font-weight: 500;
      background-color: rgba(79, 124, 255, 0.1);
      color: #4F7CFF;
    }
  }

  .school-badge {
    display: inline-flex;
    align-items: center;
    background-color: rgba(7, 193, 96, 0.08);
    border: 1rpx solid rgba(7, 193, 96, 0.25);
    border-radius: 8rpx;
    padding: 8rpx 16rpx;

    .school-badge-icon {
      font-size: 24rpx;
      margin-right: 8rpx;
    }

    .school-badge-text {
      font-size: 24rpx;
      color: #07C160;
      font-weight: 500;
    }
  }
}

// ─── Post Content Card ────────────────────────────────────────────────────────
.post-content-card {
  .content-paragraph {
    margin-bottom: 20rpx;

    &:last-child {
      margin-bottom: 0;
    }

    .content-text {
      font-size: 28rpx;
      color: #333333;
      line-height: 1.8;
    }
  }

  .image-grid {
    display: grid;
    gap: 12rpx;
    margin-top: 24rpx;

    &.grid-1 {
      grid-template-columns: 1fr;

      .image-placeholder {
        height: 360rpx;
        border-radius: 12rpx;
      }
    }

    &.grid-2 {
      grid-template-columns: 1fr 1fr;

      .image-placeholder {
        height: 240rpx;
        border-radius: 12rpx;
      }
    }

    &.grid-3 {
      grid-template-columns: 1fr 1fr 1fr;

      .image-placeholder {
        height: 200rpx;
        border-radius: 12rpx;
      }
    }

    .image-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;

      .image-placeholder-label {
        font-size: 22rpx;
        color: rgba(0, 0, 0, 0.35);
      }
    }
  }
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────
.stats-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;

  .stat-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;

    .stat-icon {
      font-size: 28rpx;
    }

    .stat-value {
      font-size: 26rpx;
      color: #666666;
    }
  }

  .stat-divider {
    width: 2rpx;
    height: 32rpx;
    background-color: #EEEEEE;
  }
}

// ─── Action Bar ───────────────────────────────────────────────────────────────
.action-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;

  .action-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 16rpx 8rpx;
    border-radius: 12rpx;
    transition: background-color 0.2s;

    &:active {
      background-color: #F5F6FA;
    }

    &--active {
      .action-label {
        color: #4F7CFF;
        font-weight: 600;
      }
    }

    &--report {
      .action-label {
        color: #999999;
      }
    }

    .action-icon {
      font-size: 40rpx;
      line-height: 1.2;
    }

    .action-label {
      font-size: 22rpx;
      color: #666666;
      margin-top: 6rpx;

      &--liked {
        color: #FF4D4F;
      }

      &--faved {
        color: #FF9500;
      }
    }
  }
}

// ─── Comment Section ──────────────────────────────────────────────────────────
.comment-section {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.06);

  .comment-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
    padding-bottom: 20rpx;
    border-bottom: 2rpx solid #F5F6FA;

    .comment-title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333333;
    }

    .comment-count {
      font-size: 24rpx;
      color: #999999;
    }
  }

  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 60rpx 0;

    .empty-text {
      font-size: 26rpx;
      color: #BBBBBB;
    }
  }

  .comment-list {
    .comment-item {
      display: flex;
      align-items: flex-start;
      padding: 20rpx 0;
      border-bottom: 2rpx solid #F5F6FA;

      &:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }

      .comment-avatar {
        width: 60rpx;
        height: 60rpx;
        border-radius: 30rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        .comment-avatar-initial {
          font-size: 24rpx;
          font-weight: 600;
          color: #FFFFFF;
        }
      }

      .comment-body {
        flex: 1;
        margin-left: 16rpx;

        .comment-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8rpx;

          .comment-author {
            font-size: 26rpx;
            font-weight: 600;
            color: #333333;
          }

          .comment-time {
            font-size: 22rpx;
            color: #BBBBBB;
          }
        }

        .comment-content {
          font-size: 26rpx;
          color: #555555;
          line-height: 1.6;
        }

        .comment-actions {
          display: flex;
          margin-top: 10rpx;

          .reply-btn {
            padding: 4rpx 16rpx;
            border: 1rpx solid #DDDDDD;
            border-radius: 100rpx;

            &:active {
              background-color: #F5F6FA;
            }

            .reply-btn-text {
              font-size: 22rpx;
              color: #999999;
            }
          }
        }
      }
    }
  }
}

// ─── Bottom Spacer ────────────────────────────────────────────────────────────
.bottom-spacer {
  height: 160rpx;
}

// ─── Fixed Bottom Bar ─────────────────────────────────────────────────────────
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #FFFFFF;
  border-top: 2rpx solid #EEEEEE;
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  gap: 16rpx;

  .comment-input-wrap {
    flex: 1;
    background-color: #F5F6FA;
    border-radius: 100rpx;
    padding: 0 24rpx;
    height: 72rpx;
    display: flex;
    align-items: center;

    .comment-input {
      flex: 1;
      font-size: 26rpx;
      color: #333333;
      background: transparent;
      height: 72rpx;
      line-height: 72rpx;
    }

    :deep(.comment-input-placeholder) {
      color: #999999;
      font-size: 26rpx;
    }
  }

  .send-btn {
    height: 72rpx;
    padding: 0 32rpx;
    border-radius: 36rpx;
    background: linear-gradient(135deg, #4F7CFF 0%, #6B95FF 100%);
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.85;
    }

    .send-btn-text {
      font-size: 26rpx;
      font-weight: 600;
      color: #FFFFFF;
    }
  }
}
</style>
