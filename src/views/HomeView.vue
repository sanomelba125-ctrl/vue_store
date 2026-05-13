<template>
  <div class="home-container">
    <nav-bar />
    
    <div class="main-content">
      <div class="search-sticky-wrapper" :class="{ 'is-sticky': isSearchSticky }">
        <div class="search-inner">
          <home-search @search="onSearch" />
        </div>
      </div>
      
      <div class="banner-area">
        <home-category @category-click="onCategoryClick" />
        
        <div class="banner-wrapper">
           <home-banner />
        </div>
      </div>
      
      <home-goods-list ref="goodsListRef" />
    </div>
  </div>
</template>

<script>
import HomeBanner from '@/components/home/HomeBanner'
import HomeGoodsList from '@/components/home/HomeGoodsList'
import HomeSearch from '@/components/home/HomeSearch'
import NavBar from '@/components/common/NavBar'
import HomeCategory from '@/components/home/HomeCategory'

export default {
  name: 'HomeView',
  components: {
    NavBar,      
    HomeBanner,
    HomeGoodsList,
    HomeSearch,
    HomeCategory
  },
   data() {
    return {
        isSearchSticky: false
    }
  },
  mounted() {
    this._handleScroll = () => {
      // 获取搜索栏容器的原始位置
      const wrapper = this.$el.querySelector('.search-sticky-wrapper')
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect()
        // 当搜索栏贴到顶部时（top <= 0），说明已经 sticky 了
        this.isSearchSticky = rect.top <= 0
      }
    }
    window.addEventListener('scroll', this._handleScroll, { passive: true })
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this._handleScroll)
  },
  methods: {
      onSearch({ type, keyword }) {
          
          if (type === 'goods') {
              // 调用子组件 HomeGoodsList 的方法进行刷新
              this.$refs.goodsListRef.doSearch(keyword);
          } else if (type === 'shop') {
              this.searchShops(keyword);
          }
      },
      // 当分类被点击时触发
      onCategoryClick(categoryId) {
          console.log('选中的分类ID:', categoryId);
          this.$refs.goodsListRef.filterByCategory(categoryId);
      },
      searchShops(keyword) {
          // 跳转到店铺搜索结果页
          this.$router.push({ path: '/shop/search', query: { keyword } });
      }
  }
}
</script>

<style scoped>
.home-container {
  background-color: #ffffff;
  min-height: 100vh;
}
.main-content {
  width: 1200px; 
  margin: 0 auto;
}

/* 搜索栏吸顶 */
.search-sticky-wrapper {
  position: sticky;
  top: 0;
  z-index: 1100;
  background: #fff;
  transition: box-shadow 0.25s, background-color 0.25s;
}
/* 吸顶激活时：撑满屏幕宽度 + 阴影 */
.search-sticky-wrapper.is-sticky {
  margin-left: calc(-50vw + 600px);
  margin-right: calc(-50vw + 600px);
  padding-left: calc(50vw - 600px);
  padding-right: calc(50vw - 600px);
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
.search-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.banner-area {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.banner-wrapper {
  flex: 1;
  margin-left: 10px;
  overflow: hidden;
}
</style>