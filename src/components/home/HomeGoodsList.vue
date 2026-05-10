<template>
  <div class="goods-list-wrapper">
    <div class="goods-grid" v-loading="loading">

      <el-empty v-if="goodsList.length === 0" description="暂无商品数据"></el-empty>
      
      <div class="grid-container" v-else>
        <div 
          class="grid-item" 
          v-for="goods in goodsList" 
          :key="goods.id"
          @click="toDetail(goods.id)">
          
          <el-card :body-style="{ padding: '0px' }" shadow="hover" class="item-card">
            
            <div class="img-box">
              <img :src="goods.pic" class="goods-img" :alt="goods.name">
            </div>
            
            <div class="info-box">
              <div class="goods-title" :title="goods.name">
                {{ goods.name }}
              </div>
              
              <div class="goods-bottom">
                <div class="price-area">
                  <span class="symbol">¥</span>
                  <span class="number">{{ formatPrice(goods.price) }}</span>
                </div>
                
                <div class="meta-area">
                  <span>库存 {{ goods.inventory }}</span>
                </div>

              </div>

            </div>

          </el-card>

        </div>
      </div>
    </div>

    <div class="pagination-container">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageParams.pageNum"
        :page-sizes="[10, 20, 30, 50]" 
        :page-size="pageParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        background>
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { getGoodsList } from '@/api/modules/goods'

export default {
  name: 'HomeGoodsList',
  data() {
    return {
      loading: false,
      goodsList: [],
      total: 0,
      pageParams: {
        pageNum: 1,
        pageSize: 10 
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    // 初始化数据
    init() {
      this.loading = true
      getGoodsList(this.pageParams).then(res => {
        if (res.statusCode === '200') {
          this.goodsList = res.data.records
          this.total = res.data.total
        }
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    // 按分类筛选
    filterByCategory(categoryId) {
      this.pageParams.pageNum = 1;
      this.pageParams.name = ''; 
      this.pageParams.categoryId = categoryId; 
      this.init(); 
    },
    //提供给父组件调用的搜索方法
    doSearch(keyword) {
      this.pageParams.pageNum = 1; 
      this.pageParams.name = keyword;
      this.init();
    },
    // 处理每页条数变化
    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.init()
    },

    // 处理页码变化
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.init()
    },

    // 跳转详情页
    toDetail(id) {
      console.log('点击了商品，ID为:', id); 
      if (id) {
        // 使用 name 路由跳转，并携带参数 id，对应路由配置里的 /goods/:id
        this.$router.push({ name: 'goodsDetail', params: { id: id } })
      } else {
        this.$message.error('该商品数据异常（无ID）')
      }
    },

    // 价格格式化辅助函数
    formatPrice(price) {
      return Number(price).toFixed(2) // 保持两位小数
    }
  }
}
</script>

<style scoped>
.goods-list-wrapper {
  margin-top: 10px;
  background-color: #fff; 
  padding: 10px;
  border-radius: 8px;
}


.grid-container {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -10px; 
}

.grid-item {
  width: 20%; 
  padding: 10px; 
  box-sizing: border-box;
}

@media screen and (max-width: 1200px) {
  .grid-item {
    width: 25%;
  }
}

/* 卡片样式 */
.item-card {
  border: 1px solid #f0f0f0; 
  border-radius: 12px; 
  overflow: hidden;

  cursor: pointer;
  transition: all 0.2s linear;
}
/* 当鼠标悬停 */
.item-card:hover {
  transform: translateY(-4px); 
  box-shadow: 0 10px 15px rgba(0,0,0,0.07); 
}

/* 图片区域 */
.img-box {
  width: 100%;
  aspect-ratio: 1 / 1; 
  background: #f9f9f9;
  overflow: hidden;
  position: relative;
}

.goods-img {
  width: 100%;
  height: 100%;
  object-fit: cover; 
  display: block;
}

/* 内容区域 */
.info-box {
  padding: 10px 12px;
}

/* 标题样式 */
.goods-title {
  font-size: 14px;
  color: #333;
  line-height: 20px;
  height: 40px; 
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  margin-bottom: 8px;
  word-break: break-all;
}

/* 底部价格 */
.goods-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.price-area {
  color: #ff5000; 
  font-weight: bold;
  line-height: 1;
}

.price-area .symbol {
  font-size: 12px;
  margin-right: 2px;
}

.price-area .number {
  font-size: 18px;
}

.meta-area {
  font-size: 12px;
  color: #999;
}

/* --- 分页区域 --- */
.pagination-container {
  margin-top: 30px;
  padding-bottom: 20px;
  text-align: center; /* 居中显示 */
}
</style>