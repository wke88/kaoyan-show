import { defineStore } from 'pinia'

export type FavoriteType = 'expose' | 'post' | 'prospectus'

export interface FavoriteItem {
  id: string
  type: FavoriteType
  title: string
  summary: string
  createdAt: string
}

interface FavoriteState {
  items: FavoriteItem[]
}

export const useFavoriteStore = defineStore('favorite', {
  state: (): FavoriteState => ({
    items: [],
  }),

  actions: {
    addFavorite(item: Omit<FavoriteItem, 'createdAt'>): void {
      if (!this.isFavorited(item.id, item.type)) {
        this.items.unshift({
          ...item,
          createdAt: new Date().toISOString(),
        })
      }
    },

    removeFavorite(id: string, type: FavoriteType): void {
      const index = this.items.findIndex((item) => item.id === id && item.type === type)
      if (index !== -1) {
        this.items.splice(index, 1)
      }
    },

    isFavorited(id: string, type: FavoriteType): boolean {
      return this.items.some((item) => item.id === id && item.type === type)
    },

    getFavoritesByType(type: FavoriteType): FavoriteItem[] {
      return this.items.filter((item) => item.type === type)
    },
  },

  persist: {
    storage: {
      getItem(key: string): string | null {
        return uni.getStorageSync(key) || null
      },
      setItem(key: string, value: string): void {
        uni.setStorageSync(key, value)
      },
      removeItem(key: string): void {
        uni.removeStorageSync(key)
      },
    },
  },
})
