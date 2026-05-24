<template>
  <div class="shop-search-page">
    <nav-bar />

    <div class="search-sticky-wrapper">
      <div class="w">
        <home-search :init-keyword="keyword" init-type="shop" @search="onSearch" />
      </div>
    </div>

    <div class="w">

      <!-- 搜索结果提示 -->
      <div class="result-header">
        <span class="result-text" v-if="keyword">
          搜索 "<strong>{{ keyword }}</strong>" 相关店铺，共找到 <strong>{{ total }}</strong> 家
        </span>
        <span class="result-text" v-else>全部店铺</span>
      </div>

      <!-- 店铺卡片列表 -->
      <div class="shop-list" v-loading="loading">
        <el-empty v-if="!loading && shopList.length === 0" description="没有找到相关店铺"></el-empty>

        <div class="shop-card" v-for="shop in shopList" :key="shop.id" @click="toShopDetail(shop.id)">
          <div class="shop-card-left">
            <div class="shop-logo">
              <i class="el-icon-s-shop"></i>
            </div>
          </div>
          <div class="shop-card-center">
            <div class="shop-name">{{ shop.shopname }}</div>
            <div class="shop-meta">
              <span class="meta-item" v-if="shop.address">
                <i class="el-icon-location-outline"></i> {{ shop.address }}
              </span>
              <span class="meta-item" v-if="shop.telephone">
                <i class="el-icon-phone-outline"></i> {{ shop.telephone }}
              </span>
            </div>
            <div class="shop-time">
              <span>开店时间：{{ shop.createTime || '未知' }}</span>
            </div>
          </div>
          <div class="shop-card-right">
            <el-button type="danger" size="small" plain>进入店铺</el-button>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-container" v-if="total > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 30]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          background>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/common/NavBar'
import HomeSearch from '@/components/home/HomeSearch'
import { getShopList } from '@/api/modules/shop'

export default {
  name: 'ShopSearchResult',
  components: { NavBar, HomeSearch },
  data() {
    return {
      keyword: '',
      loading: false,
      shopList: [],
      total: 0,
      pageNum: 1,
      pageSize: 10
    }
  },
  mounted() {
    // 从路由 query 中获取搜索关键词
    this.keyword = this.$route.query.keyword || ''
    this.loadShops()
  },
  watch: {
    // 监听路由变化（同一页面不同关键词跳转时）
    '$route.query.keyword'(newVal) {
      this.keyword = newVal || ''
      this.pageNum = 1
      this.loadShops()
    }
  },
  methods: {
    loadShops() {
      this.loading = true
      getShopList({ name: this.keyword, pageNum: this.pageNum, pageSize: this.pageSize }).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.shopList = res.data.records
          this.total = res.data.total
        }
      }).catch(() => {
        this.loading = false
      })
    },
    // 处理 HomeSearch 组件的搜索事件
    onSearch({ type, keyword }) {
      if (type === 'shop') {
        // 继续搜店铺，更新路由 query 触发 watch 重新加载
        this.$router.push({ path: '/shop/search', query: { keyword } })
      } else {
        // 切换到搜商品，跳回首页并带上关键词
        this.$router.push({ path: '/home', query: { keyword } })
      }
    },
    toShopDetail(id) {
      this.$router.push(`/shop/${id}`)
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1   // 切换每页条数时重置到第一页，避免请求超出范围的页码
      this.loadShops()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadShops()
    }
  }
}
</script>

<style scoped>
.shop-search-page {
  background-color: #ffffff;
  min-height: 100vh;
  padding-bottom: 40px;
}
.w {
  width: 1200px;
  margin: 0 auto;
}

/* 搜索栏 */
.search-sticky-wrapper {
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  margin-bottom: 0;
}

/* 结果提示 */
.result-header {
  padding: 10px 0 20px;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}
.result-text {
  font-size: 14px;
  color: #666;
}
.result-text strong {
  color: #ff5000;
}

/* 店铺卡片 */
.shop-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 8px;
  padding: 20px 24px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: box-shadow 0.3s, transform 0.2s;
  border: 1px solid #f0f0f0;
}
.shop-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* 左侧 logo */
.shop-card-left {
  flex-shrink: 0;
  margin-right: 20px;
}
.shop-logo {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #ff9900, #ff5000);
  color: #fff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
}

/* 中间信息 */
.shop-card-center {
  flex: 1;
  min-width: 0;
}
.shop-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.shop-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 6px;
}
.meta-item {
  font-size: 13px;
  color: #888;
}
.meta-item i {
  margin-right: 4px;
  color: #aaa;
}
.shop-time {
  font-size: 12px;
  color: #bbb;
}

/* 右侧按钮 */
.shop-card-right {
  flex-shrink: 0;
  margin-left: 20px;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 30px 0;
}
</style>
