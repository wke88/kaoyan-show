<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'

// ─── Store ────────────────────────────────────────────────────────────────────
const userStore = useUserStore()

// ─── Constants ────────────────────────────────────────────────────────────────
const ALL_TAGS = ['院校选择', '复试经验', '备考避坑', '调剂攻略', '上岸晒分', '考研日记']
const MAX_TAGS = 3
const TITLE_MIN = 5
const TITLE_MAX = 50
const CONTENT_MIN = 10
const CONTENT_MAX = 2000

// ─── State ────────────────────────────────────────────────────────────────────
const selectedTags = ref<string[]>([])
const title = ref('')
const content = ref('')
const relatedSchool = ref('')
const relatedMajor = ref('')
const isSubmitting = ref(false)

// ─── Computed ─────────────────────────────────────────────────────────────────
const titleCount = computed(() => title.value.length)
const contentCount = computed(() => content.value.length)

const titleCountColor = computed(() =>
  titleCount.value > TITLE_MAX ? '#FF4D4F' : '#999999'
)
const contentCountColor = computed(() =>
  contentCount.value > CONTENT_MAX ? '#FF4D4F' : '#999999'
)

const canSubmit = computed(() =>
  selectedTags.value.length >= 1 &&
  title.value.trim().length >= TITLE_MIN &&
  title.value.trim().length <= TITLE_MAX &&
  content.value.trim().length >= CONTENT_MIN &&
  content.value.trim().length <= CONTENT_MAX
)

// ─── Handlers ────────────────────────────────────────────────────────────────
function handleBack() {
  uni.navigateBack()
}

function handleToggleTag(tag: string) {
  const idx = selectedTags.value.indexOf(tag)
  if (idx !== -1) {
    selectedTags.value.splice(idx, 1)
  } else {
    if (selectedTags.value.length >= MAX_TAGS) {
      uni.showToast({ title: `最多选择 ${MAX_TAGS} 个话题`, icon: 'none' })
      return
    }
    selectedTags.value.push(tag)
  }
}

function isTagSelected(tag: string): boolean {
  return selectedTags.value.includes(tag)
}

function handleSubmit() {
  if (!userStore.checkLogin()) return

  // Validation
  if (selectedTags.value.length === 0) {
    uni.showToast({ title: '请至少选择一个话题', icon: 'none' })
    return
  }
  if (title.value.trim().length < TITLE_MIN) {
    uni.showToast({ title: `标题至少 ${TITLE_MIN} 个字`, icon: 'none' })
    return
  }
  if (title.value.trim().length > TITLE_MAX) {
    uni.showToast({ title: `标题不超过 ${TITLE_MAX} 个字`, icon: 'none' })
    return
  }
  if (content.value.trim().length < CONTENT_MIN) {
    uni.showToast({ title: `内容至少 ${CONTENT_MIN} 个字`, icon: 'none' })
    return
  }
  if (content.value.trim().length > CONTENT_MAX) {
    uni.showToast({ title: `内容不超过 ${CONTENT_MAX} 个字`, icon: 'none' })
    return
  }

  isSubmitting.value = true

  // Simulate async submit
  setTimeout(() => {
    isSubmitting.value = false
    uni.showToast({ title: '发布成功！', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1200)
  }, 800)
}
</script>

<template>
  <view class="page">
    <!-- ─── Navigation Bar ──────────────────────────────────────────────── -->
    <view class="nav-bar">
      <view class="nav-back" @tap="handleBack">
        <text class="nav-back-arrow">‹</text>
      </view>
      <text class="nav-title">发布帖子</text>
      <view class="nav-publish-wrap">
        <view
          class="nav-publish-btn"
          :class="{ 'nav-publish-btn--disabled': !canSubmit || isSubmitting }"
          @tap="handleSubmit"
        >
          <text class="nav-publish-text">{{ isSubmitting ? '发布中...' : '发布' }}</text>
        </view>
      </view>
    </view>

    <!-- ─── Scrollable Form ────────────────────────────────────────────── -->
    <scroll-view class="scroll-area" scroll-y>

      <!-- ① 话题标签选择 -->
      <view class="form-section">
        <view class="section-label-row">
          <text class="section-label">选择话题</text>
          <text class="section-required">*</text>
          <text class="section-hint">（最多 {{ MAX_TAGS }} 个）</text>
          <text class="section-count">{{ selectedTags.length }}/{{ MAX_TAGS }}</text>
        </view>
        <view class="tags-grid">
          <view
            v-for="tag in ALL_TAGS"
            :key="tag"
            class="tag-chip"
            :class="{ 'tag-chip--selected': isTagSelected(tag) }"
            @tap="handleToggleTag(tag)"
          >
            <text v-if="isTagSelected(tag)" class="tag-check">✓ </text>
            <text class="tag-chip-text">{{ tag }}</text>
          </view>
        </view>
      </view>

      <view class="form-divider" />

      <!-- ② 标题输入 -->
      <view class="form-section">
        <view class="section-label-row">
          <text class="section-label">标题</text>
          <text class="section-required">*</text>
          <text class="field-counter" :style="{ color: titleCountColor }">
            {{ titleCount }}/{{ TITLE_MAX }}
          </text>
        </view>
        <view class="input-wrap">
          <input
            v-model="title"
            class="field-input"
            placeholder="请输入标题（5-50字）"
            placeholder-class="field-placeholder"
            :maxlength="TITLE_MAX"
          />
        </view>
      </view>

      <view class="form-divider" />

      <!-- ③ 内容输入 -->
      <view class="form-section">
        <view class="section-label-row">
          <text class="section-label">内容</text>
          <text class="section-required">*</text>
          <text class="field-counter" :style="{ color: contentCountColor }">
            {{ contentCount }}/{{ CONTENT_MAX }}
          </text>
        </view>
        <view class="textarea-wrap">
          <textarea
            v-model="content"
            class="field-textarea"
            placeholder="分享你的考研经历、经验或问题..."
            placeholder-class="field-placeholder"
            :maxlength="CONTENT_MAX"
            auto-height
          />
        </view>
      </view>

      <view class="form-divider" />

      <!-- ④ 关联院校/专业（可选） -->
      <view class="form-section">
        <view class="section-label-row">
          <text class="section-label">关联院校/专业</text>
          <text class="section-optional">（可选）</text>
        </view>

        <!-- 关联院校 -->
        <view class="sub-field">
          <text class="sub-field-label">关联院校</text>
          <view class="input-wrap input-wrap--inline">
            <input
              v-model="relatedSchool"
              class="field-input"
              placeholder="输入院校名称（选填）"
              placeholder-class="field-placeholder"
            />
          </view>
        </view>

        <!-- 关联专业 -->
        <view class="sub-field sub-field--last">
          <text class="sub-field-label">关联专业</text>
          <view class="input-wrap input-wrap--inline">
            <input
              v-model="relatedMajor"
              class="field-input"
              placeholder="输入专业名称（选填）"
              placeholder-class="field-placeholder"
            />
          </view>
        </view>
      </view>

      <!-- ─── Submit Tips ─────────────────────────────────────────────── -->
      <view class="submit-tips">
        <text class="submit-tips-text">请遵守社区规范，不得发布违规内容</text>
      </view>

      <!-- ─── Full Submit Button ──────────────────────────────────────── -->
      <view class="submit-btn-wrap">
        <view
          class="submit-btn"
          :class="{ 'submit-btn--disabled': !canSubmit || isSubmitting }"
          @tap="handleSubmit"
        >
          <text class="submit-btn-text">{{ isSubmitting ? '发布中...' : '立即发布' }}</text>
        </view>
      </view>

      <!-- Bottom spacer -->
      <view class="bottom-spacer" />
    </scroll-view>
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

  .nav-publish-wrap {
    width: 100rpx;
    display: flex;
    justify-content: flex-end;

    .nav-publish-btn {
      height: 60rpx;
      padding: 0 20rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 30rpx;

      &:active {
        background-color: rgba(79, 124, 255, 0.08);
      }

      &--disabled {
        opacity: 0.45;
        pointer-events: none;
      }

      .nav-publish-text {
        font-size: 28rpx;
        font-weight: 600;
        color: #4F7CFF;
      }
    }
  }
}

// ─── Scroll Area ──────────────────────────────────────────────────────────────
.scroll-area {
  flex: 1;
  padding-top: calc(var(--status-bar-height, 44px) + 88rpx + 20rpx);
}

// ─── Form Section ─────────────────────────────────────────────────────────────
.form-section {
  background-color: #FFFFFF;
  padding: 28rpx 32rpx;

  .section-label-row {
    display: flex;
    align-items: baseline;
    margin-bottom: 20rpx;
    gap: 4rpx;

    .section-label {
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
    }

    .section-required {
      font-size: 28rpx;
      color: #FF4D4F;
      font-weight: 600;
    }

    .section-hint {
      font-size: 24rpx;
      color: #999999;
      margin-left: 4rpx;
    }

    .section-optional {
      font-size: 24rpx;
      color: #BBBBBB;
      margin-left: 4rpx;
    }

    .section-count {
      margin-left: auto;
      font-size: 24rpx;
      color: #BBBBBB;
    }
  }
}

// ─── Form Divider ─────────────────────────────────────────────────────────────
.form-divider {
  height: 16rpx;
  background-color: #F5F6FA;
}

// ─── Tags Grid ────────────────────────────────────────────────────────────────
.tags-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;

  .tag-chip {
    display: inline-flex;
    align-items: center;
    padding: 10rpx 24rpx;
    border-radius: 100rpx;
    border: 2rpx solid #DDDDDD;
    background-color: #FAFAFA;
    transition: all 0.2s;

    &:active {
      opacity: 0.8;
    }

    &--selected {
      border-color: #4F7CFF;
      background-color: rgba(79, 124, 255, 0.08);

      .tag-chip-text {
        color: #4F7CFF;
        font-weight: 600;
      }
    }

    .tag-check {
      font-size: 22rpx;
      color: #4F7CFF;
      font-weight: 700;
    }

    .tag-chip-text {
      font-size: 26rpx;
      color: #666666;
    }
  }
}

// ─── Input Wrap ───────────────────────────────────────────────────────────────
.input-wrap {
  background-color: #F8F9FB;
  border-radius: 12rpx;
  padding: 0 24rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid #EEEEEE;

  &:focus-within {
    border-color: #4F7CFF;
    background-color: #FAFCFF;
  }

  &--inline {
    margin-top: 8rpx;
  }

  .field-input {
    flex: 1;
    font-size: 28rpx;
    color: #333333;
    background: transparent;
    height: 88rpx;
    line-height: 88rpx;
  }
}

// ─── Field Counter ────────────────────────────────────────────────────────────
.field-counter {
  margin-left: auto;
  font-size: 22rpx;
  color: #999999;
  transition: color 0.2s;
}

// ─── Textarea Wrap ────────────────────────────────────────────────────────────
.textarea-wrap {
  background-color: #F8F9FB;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  border: 2rpx solid #EEEEEE;
  min-height: 280rpx;

  &:focus-within {
    border-color: #4F7CFF;
    background-color: #FAFCFF;
  }

  .field-textarea {
    width: 100%;
    min-height: 240rpx;
    font-size: 28rpx;
    color: #333333;
    line-height: 1.7;
    background: transparent;
  }
}

// ─── Placeholder Style ────────────────────────────────────────────────────────
:deep(.field-placeholder) {
  color: #BBBBBB;
  font-size: 26rpx;
}

// ─── Sub Fields ───────────────────────────────────────────────────────────────
.sub-field {
  margin-bottom: 20rpx;

  &--last {
    margin-bottom: 0;
  }

  .sub-field-label {
    font-size: 26rpx;
    color: #555555;
    display: block;
    margin-bottom: 8rpx;
    font-weight: 500;
  }
}

// ─── Submit Tips ──────────────────────────────────────────────────────────────
.submit-tips {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 32rpx 8rpx;

  .submit-tips-text {
    font-size: 22rpx;
    color: #BBBBBB;
  }
}

// ─── Submit Button ────────────────────────────────────────────────────────────
.submit-btn-wrap {
  padding: 20rpx 32rpx;

  .submit-btn {
    height: 96rpx;
    border-radius: 48rpx;
    background: linear-gradient(135deg, #4F7CFF 0%, #6B95FF 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 24rpx rgba(79, 124, 255, 0.35);

    &:active {
      opacity: 0.85;
      transform: scale(0.99);
    }

    &--disabled {
      background: linear-gradient(135deg, #B0B8D4 0%, #C5CCDE 100%);
      box-shadow: none;
      pointer-events: none;
    }

    .submit-btn-text {
      font-size: 32rpx;
      font-weight: 600;
      color: #FFFFFF;
      letter-spacing: 2rpx;
    }
  }
}

// ─── Bottom Spacer ────────────────────────────────────────────────────────────
.bottom-spacer {
  height: 60rpx;
}
</style>
