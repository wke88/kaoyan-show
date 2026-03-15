<template>
  <view class="create-page">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-back" @tap="handleBack">
        <text class="nav-back-icon">←</text>
        <text class="nav-back-text">返回</text>
      </view>
      <text class="nav-title">提交爆料</text>
      <view class="nav-placeholder" />
    </view>

    <scroll-view class="scroll-content" scroll-y>
      <!-- Type Segmented Control -->
      <view class="segment-card">
        <text class="segment-label">爆料类型</text>
        <view class="segment-control">
          <view
            v-for="tab in typeTabs"
            :key="tab.value"
            class="segment-item"
            :class="{ active: exposeType === tab.value }"
            @tap="exposeType = tab.value"
          >
            <text>{{ tab.label }}</text>
          </view>
        </view>
      </view>

      <!-- Form Card -->
      <view class="form-card">
        <!-- Common Fields -->
        <view class="form-item" :class="{ error: errors.schoolName }">
          <text class="form-label">院校名称 <text class="required">*</text></text>
          <input
            v-model="form.schoolName"
            class="form-input"
            placeholder="请输入院校名称"
            @input="clearError('schoolName')"
          />
          <text v-if="errors.schoolName" class="error-tip">请填写院校名称</text>
        </view>

        <view class="form-item" :class="{ error: errors.majorName }">
          <text class="form-label">专业名称 <text class="required">*</text></text>
          <input
            v-model="form.majorName"
            class="form-input"
            placeholder="请输入专业名称"
            @input="clearError('majorName')"
          />
          <text v-if="errors.majorName" class="error-tip">请填写专业名称</text>
        </view>

        <view class="form-item" :class="{ error: errors.year }">
          <text class="form-label">年份 <text class="required">*</text></text>
          <picker
            mode="selector"
            :range="yearOptions"
            :value="yearIndex"
            @change="onYearChange"
          >
            <view class="picker-display" :class="{ placeholder: !form.year }">
              <text>{{ form.year ? `${form.year}年` : '请选择年份' }}</text>
              <text class="picker-arrow">▾</text>
            </view>
          </picker>
          <text v-if="errors.year" class="error-tip">请选择年份</text>
        </view>

        <!-- 初试 Extra Fields -->
        <template v-if="exposeType === 'first'">
          <view class="form-item">
            <text class="form-label">总分</text>
            <input
              v-model="form.totalScore"
              class="form-input"
              type="number"
              placeholder="请输入总分"
            />
          </view>

          <view class="form-item">
            <text class="form-label">各科分数</text>
            <view class="subjects-grid">
              <view
                v-for="subject in subjectFields"
                :key="subject.key"
                class="subject-input-item"
              >
                <text class="subject-input-label">{{ subject.label }}</text>
                <input
                  v-model="form.subjectScores[subject.key]"
                  class="subject-input"
                  type="number"
                  :placeholder="subject.label"
                />
              </view>
            </view>
          </view>

          <view class="form-item" :class="{ error: errors.result }">
            <text class="form-label">录取结果 <text class="required">*</text></text>
            <view class="radio-group">
              <view
                v-for="opt in firstResultOptions"
                :key="opt.value"
                class="radio-item"
                @tap="form.result = opt.value; clearError('result')"
              >
                <view class="radio-circle" :class="{ selected: form.result === opt.value }">
                  <view v-if="form.result === opt.value" class="radio-dot" />
                </view>
                <text class="radio-label">{{ opt.label }}</text>
              </view>
            </view>
            <text v-if="errors.result" class="error-tip">请选择录取结果</text>
          </view>

          <view class="form-item">
            <text class="form-label">备注 / 经验</text>
            <textarea
              v-model="form.remark"
              class="form-textarea"
              placeholder="请分享你的备考经验（选填）"
              :maxlength="500"
            />
            <text class="char-counter">{{ form.remark.length }}/500</text>
          </view>
        </template>

        <!-- 复试 Extra Fields -->
        <template v-if="exposeType === 'retest'">
          <view class="form-item">
            <text class="form-label">初试总分</text>
            <input
              v-model="form.firstTotalScore"
              class="form-input"
              type="number"
              placeholder="请输入初试总分"
            />
          </view>

          <view class="form-item">
            <text class="form-label">复试情况</text>
            <textarea
              v-model="form.retestDesc"
              class="form-textarea"
              placeholder="请描述复试过程、内容等"
              :maxlength="500"
            />
            <text class="char-counter">{{ form.retestDesc.length }}/500</text>
          </view>

          <view class="form-item" :class="{ error: errors.result }">
            <text class="form-label">最终结果 <text class="required">*</text></text>
            <view class="radio-group">
              <view
                v-for="opt in retestResultOptions"
                :key="opt.value"
                class="radio-item"
                @tap="form.result = opt.value; clearError('result')"
              >
                <view class="radio-circle" :class="{ selected: form.result === opt.value }">
                  <view v-if="form.result === opt.value" class="radio-dot" />
                </view>
                <text class="radio-label">{{ opt.label }}</text>
              </view>
            </view>
            <text v-if="errors.result" class="error-tip">请选择最终结果</text>
          </view>

          <view class="form-item">
            <text class="form-label">备注</text>
            <textarea
              v-model="form.remark"
              class="form-textarea"
              placeholder="其他补充说明（选填）"
              :maxlength="500"
            />
            <text class="char-counter">{{ form.remark.length }}/500</text>
          </view>
        </template>

        <!-- 调剂 Extra Fields -->
        <template v-if="exposeType === 'transfer'">
          <view class="form-item">
            <text class="form-label">调出学校</text>
            <input
              v-model="form.transferFrom"
              class="form-input"
              placeholder="请输入调出学校名称"
            />
          </view>

          <view class="form-item">
            <text class="form-label">调入学校</text>
            <input
              v-model="form.transferTo"
              class="form-input"
              placeholder="请输入调入学校名称"
            />
          </view>

          <view class="form-item" :class="{ error: errors.result }">
            <text class="form-label">最终结果 <text class="required">*</text></text>
            <view class="radio-group">
              <view
                v-for="opt in retestResultOptions"
                :key="opt.value"
                class="radio-item"
                @tap="form.result = opt.value; clearError('result')"
              >
                <view class="radio-circle" :class="{ selected: form.result === opt.value }">
                  <view v-if="form.result === opt.value" class="radio-dot" />
                </view>
                <text class="radio-label">{{ opt.label }}</text>
              </view>
            </view>
            <text v-if="errors.result" class="error-tip">请选择最终结果</text>
          </view>

          <view class="form-item">
            <text class="form-label">备注</text>
            <textarea
              v-model="form.remark"
              class="form-textarea"
              placeholder="其他补充说明（选填）"
              :maxlength="500"
            />
            <text class="char-counter">{{ form.remark.length }}/500</text>
          </view>
        </template>
      </view>

      <!-- Notice Card -->
      <view class="notice-card">
        <text class="notice-title">提交须知</text>
        <view class="notice-item">
          <text class="notice-dot">•</text>
          <text class="notice-text">请提供真实信息，不实信息将被删除</text>
        </view>
        <view class="notice-item">
          <text class="notice-dot">•</text>
          <text class="notice-text">个人隐私信息将被保护</text>
        </view>
        <view class="notice-item">
          <text class="notice-dot">•</text>
          <text class="notice-text">审核通过后将公开显示</text>
        </view>
      </view>

      <!-- Submit Button -->
      <view class="submit-wrapper">
        <button class="submit-btn" @tap="handleSubmit">提交爆料</button>
      </view>

      <view class="bottom-safe" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

type ExposeType = 'first' | 'retest' | 'transfer'

interface SubjectScores {
  politics: string
  english: string
  math: string
  major: string
}

interface FormData {
  schoolName: string
  majorName: string
  year: number | null
  totalScore: string
  firstTotalScore: string
  subjectScores: SubjectScores
  retestDesc: string
  transferFrom: string
  transferTo: string
  result: string
  remark: string
}

interface FormErrors {
  schoolName: boolean
  majorName: boolean
  year: boolean
  result: boolean
}

const exposeType = ref<ExposeType>('first')

const typeTabs = [
  { label: '初试', value: 'first' as ExposeType },
  { label: '复试', value: 'retest' as ExposeType },
  { label: '调剂', value: 'transfer' as ExposeType },
]

const yearOptions = ['2020', '2021', '2022', '2023', '2024', '2025', '2026']
const yearIndex = computed(() => {
  if (!form.year) return 0
  const idx = yearOptions.indexOf(String(form.year))
  return idx >= 0 ? idx : 0
})

const subjectFields = [
  { key: 'politics' as keyof SubjectScores, label: '政治' },
  { key: 'english' as keyof SubjectScores, label: '英语' },
  { key: 'math' as keyof SubjectScores, label: '数学' },
  { key: 'major' as keyof SubjectScores, label: '专业课' },
]

const firstResultOptions = [
  { label: '录取', value: 'admitted' },
  { label: '未录取', value: 'rejected' },
  { label: '调剂', value: 'transfer' },
]

const retestResultOptions = [
  { label: '录取', value: 'admitted' },
  { label: '未录取', value: 'rejected' },
]

const form = reactive<FormData>({
  schoolName: '',
  majorName: '',
  year: null,
  totalScore: '',
  firstTotalScore: '',
  subjectScores: {
    politics: '',
    english: '',
    math: '',
    major: '',
  },
  retestDesc: '',
  transferFrom: '',
  transferTo: '',
  result: '',
  remark: '',
})

const errors = reactive<FormErrors>({
  schoolName: false,
  majorName: false,
  year: false,
  result: false,
})

// Reset result when type changes
watch(exposeType, () => {
  form.result = ''
  errors.result = false
})

function onYearChange(e: any) {
  const idx = e.detail.value as number
  form.year = parseInt(yearOptions[idx])
  clearError('year')
}

function clearError(field: keyof FormErrors) {
  errors[field] = false
}

function validateForm(): boolean {
  let valid = true

  if (!form.schoolName.trim()) {
    errors.schoolName = true
    valid = false
  }

  if (!form.majorName.trim()) {
    errors.majorName = true
    valid = false
  }

  if (!form.year) {
    errors.year = true
    valid = false
  }

  if (!form.result) {
    errors.result = true
    valid = false
  }

  return valid
}

function handleBack() {
  uni.navigateBack()
}

function handleSubmit() {
  if (!userStore.checkLogin()) return

  const valid = validateForm()
  if (!valid) {
    uni.showToast({ title: '请完善必填信息', icon: 'none' })
    return
  }

  // Mock submit success
  uni.showToast({
    title: '提交成功，等待审核',
    icon: 'success',
    duration: 1500,
  })

  setTimeout(() => {
    uni.navigateBack()
  }, 1600)
}
</script>

<style lang="scss" scoped>
.create-page {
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
}

// Segment Card
.segment-card {
  background: #fff;
  margin: 24rpx 24rpx 16rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.segment-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

.segment-control {
  display: flex;
  background: #f5f6fa;
  border-radius: 12rpx;
  padding: 6rpx;
}

.segment-item {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #666;
  transition: all 0.2s;

  &.active {
    background: #fff;
    color: #1890ff;
    font-weight: 600;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  }
}

// Form Card
.form-card {
  background: #fff;
  margin: 0 24rpx 16rpx;
  border-radius: 16rpx;
  padding: 16rpx 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.form-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  &.error {
    .form-input,
    .picker-display,
    .form-textarea {
      border-color: #f5222d;
      background-color: #fff1f0;
    }
  }
}

.form-label {
  font-size: 26rpx;
  font-weight: 500;
  color: #333;
  display: block;
  margin-bottom: 12rpx;
}

.required {
  color: #f5222d;
  font-size: 24rpx;
}

.form-input {
  width: 100%;
  background: #f8f9fa;
  border: 2rpx solid transparent;
  border-radius: 10rpx;
  padding: 18rpx 20rpx;
  font-size: 26rpx;
  color: #333;
  box-sizing: border-box;
  transition: border-color 0.2s;

  &:focus {
    border-color: #1890ff;
    background: #fff;
  }
}

.form-textarea {
  width: 100%;
  background: #f8f9fa;
  border: 2rpx solid transparent;
  border-radius: 10rpx;
  padding: 18rpx 20rpx;
  font-size: 26rpx;
  color: #333;
  min-height: 160rpx;
  box-sizing: border-box;
  transition: border-color 0.2s;

  &:focus {
    border-color: #1890ff;
    background: #fff;
  }
}

.char-counter {
  display: block;
  text-align: right;
  font-size: 22rpx;
  color: #bbb;
  margin-top: 8rpx;
}

.error-tip {
  display: block;
  font-size: 22rpx;
  color: #f5222d;
  margin-top: 8rpx;
}

// Picker
.picker-display {
  background: #f8f9fa;
  border: 2rpx solid transparent;
  border-radius: 10rpx;
  padding: 18rpx 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  text {
    font-size: 26rpx;
    color: #333;
  }

  &.placeholder text:first-child {
    color: #bbb;
  }
}

.picker-arrow {
  color: #bbb;
  font-size: 24rpx;
}

// Subjects Grid
.subjects-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.subject-input-item {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.subject-input-label {
  font-size: 24rpx;
  color: #666;
}

.subject-input {
  background: #f8f9fa;
  border: 2rpx solid transparent;
  border-radius: 8rpx;
  padding: 14rpx 16rpx;
  font-size: 26rpx;
  color: #333;
  text-align: center;
  box-sizing: border-box;

  &:focus {
    border-color: #1890ff;
    background: #fff;
  }
}

// Radio Group
.radio-group {
  display: flex;
  gap: 32rpx;
  flex-wrap: wrap;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.radio-circle {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.2s;

  &.selected {
    border-color: #1890ff;
  }
}

.radio-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #1890ff;
}

.radio-label {
  font-size: 26rpx;
  color: #333;
}

// Notice Card
.notice-card {
  background: #f8f9fa;
  margin: 0 24rpx 16rpx;
  border-radius: 16rpx;
  padding: 28rpx 32rpx;
}

.notice-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #666;
  display: block;
  margin-bottom: 16rpx;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.notice-dot {
  font-size: 26rpx;
  color: #999;
  line-height: 1.5;
}

.notice-text {
  font-size: 24rpx;
  color: #999;
  line-height: 1.6;
  flex: 1;
}

// Submit Button
.submit-wrapper {
  padding: 0 24rpx 16rpx;
}

.submit-btn {
  width: 100%;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 16rpx;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;

  &:active {
    opacity: 0.85;
  }
}

.bottom-safe {
  height: calc(40rpx + env(safe-area-inset-bottom));
}
</style>
