/**
 * Format a date string to relative time (e.g. "3分钟前", "2小时前")
 */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(months / 12)

  if (seconds < 60) {
    return '刚刚'
  } else if (minutes < 60) {
    return `${minutes}分钟前`
  } else if (hours < 24) {
    return `${hours}小时前`
  } else if (days < 30) {
    return `${days}天前`
  } else if (months < 12) {
    return `${months}个月前`
  } else {
    return `${years}年前`
  }
}

/**
 * Returns CSS class for admit result
 */
export function getResultClass(result: string): string {
  const map: Record<string, string> = {
    admitted: 'result-admitted',
    rejected: 'result-rejected',
    transferred: 'result-transferred',
  }
  return map[result] || 'result-unknown'
}

/**
 * Returns display text for admit result
 */
export function getResultText(result: string): string {
  const map: Record<string, string> = {
    admitted: '录取',
    rejected: '未录取',
    transferred: '调剂',
  }
  return map[result] || '未知'
}

/**
 * Returns CSS class for expose type tag
 */
export function getTypeTagClass(type: string): string {
  const map: Record<string, string> = {
    initial: 'type-initial',
    retest: 'type-retest',
    transfer: 'type-transfer',
  }
  return map[type] || 'tag-default'
}

/**
 * Returns display text for expose type
 */
export function getTypeText(type: string): string {
  const map: Record<string, string> = {
    initial: '初试',
    retest: '复试',
    transfer: '调剂',
  }
  return map[type] || '其他'
}

/**
 * Returns CSS rank class for top-3 ranking
 */
export function getRankClass(index: number): string {
  if (index === 0) return 'rank-gold'
  if (index === 1) return 'rank-silver'
  if (index === 2) return 'rank-bronze'
  return ''
}

/**
 * Returns CSS class for credibility tag based on level
 */
export function getCredibilityTagClass(level: number): string {
  if (level >= 90) return 'credibility-high'
  if (level >= 60) return 'credibility-medium'
  return 'credibility-low'
}

/**
 * Navigate to expose detail page
 */
export function navigateToExposeDetail(id: string): void {
  uni.navigateTo({ url: `/sub-expose/detail/index?id=${id}` })
}

/**
 * Navigate to post detail page
 */
export function navigateToPostDetail(id: string): void {
  uni.navigateTo({ url: `/sub-community/post-detail/index?id=${id}` })
}

/**
 * Navigate to search page with optional keyword
 */
export function navigateToSearch(keyword?: string): void {
  const url = keyword
    ? `/sub-search/index/index?keyword=${encodeURIComponent(keyword)}`
    : '/sub-search/index/index'
  uni.navigateTo({ url })
}

/**
 * Navigate to create expose page
 */
export function navigateToCreateExpose(): void {
  uni.navigateTo({ url: '/sub-expose/create/index' })
}

/**
 * Navigate to school detail page
 */
export function navigateToSchoolDetail(school: string): void {
  uni.navigateTo({ url: `/sub-search/school-detail/index?school=${encodeURIComponent(school)}` })
}

/**
 * Get current page options (query params)
 */
export function getPageOptions(): Record<string, string> {
  const pages = getCurrentPages()
  if (pages.length === 0) return {}
  const currentPage = pages[pages.length - 1] as any
  return currentPage.options || {}
}
