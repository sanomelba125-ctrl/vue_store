<template>
  <div class="banner-container">
    <el-carousel :interval="4000" type="card" height="300px">
      <el-carousel-item v-for="item in bannerList" :key="item.id">
        <div class="banner-item" @click="handleBannerClick(item)">
          <img :src="item.pic" :alt="item.name" class="banner-img">
          <h3 class="banner-title">{{ item.name }}</h3>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script>
import { getHotGoods } from '@/api/modules/goods'

export default {
  name: 'HomeBanner',
  data() {
    return {
      bannerList: []
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      getHotGoods().then(res => {
        if (res.statusCode === '200') {
          this.bannerList = res.data
        }
      })
    },
    handleBannerClick(item) {
    this.$router.push(`/goods/${item.id}`);
    }
  }
}
</script>

<style scoped>
.banner-container {
  margin-bottom: 20px;
}
.banner-item {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
}
.banner-img {
  width: 100%;
  height: 100%;
  /* contain: 保持比例完整显示，可能会留白 */
  object-fit: contain;
  /* 留白部分的背景色 */
  background-color: #f0f0f0; 
  border-radius: 4px;
}
.banner-title {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.5);
  color: #fff;
  margin: 0;
  padding: 10px;
  text-align: center;
}
</style>