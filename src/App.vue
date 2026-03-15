<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('考研Show App Launch')
})

onShow(() => {
  console.log('考研Show App Show')
})
</script>

<style lang="scss">
@import './app.scss';
</style>
