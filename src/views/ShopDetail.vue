<template>
  <div class="shop-detail-page">
    <nav-bar />

    <div class="w">
      <el-card class="shop-header-card" v-loading="shopLoading">
        <div class="shop-info">
          <div class="shop-avatar">
            <i class="el-icon-s-shop"></i>
          </div>
          <div class="shop-text">
            <h1 class="shop-name">{{ shop.shopname }}</h1>
            <p class="shop-desc">
              <i class="el-icon-location-outline"></i> 地址：{{ shop.address || '暂无地址信息' }}
              <span style="margin-left: 20px;">
                <i class="el-icon-phone-outline"></i> 电话：{{ shop.telephone || '暂无联系方式' }}
              </span>
            </p>
          </div>
        </div>
      </el-card>

      <div class="goods-list-wrapper">
        <div class="list-header">店铺商品</div>
        
        <div class="goods-grid" v-loading="goodsLoading">
          <el-empty v-if="goodsList.length === 0" description="该店铺暂无商品"></el-empty>
          
          <div class="grid-container" v-else>
            <div class="grid-item" v-for="goods in goodsList" :key="goods.id" @click="toGoodsDetail(goods.id)">
              <el-card :body-style="{ padding: '0px' }" shadow="hover" class="item-card">
                <div class="img-box">
                  <img :src="goods.pic" class="goods-img">
                </div>
                <div class="info-box">
                  <div class="goods-title" :title="goods.name">{{ goods.name }}</div>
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

        <div class="pagination-container" v-if="total > 0">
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
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/common/NavBar'
import { getShopDetail } from '@/api/modules/shop'
import { getGoodsList } from '@/api/modules/goods'

export default {
  name: 'ShopDetail',
  components: { NavBar },
  data() {
    return {
      shopId: '',
      shop: {},
      shopLoading: false,
      
      goodsLoading: false,
      goodsList: [],
      total: 0,
      pageParams: {
        pageNum: 1,
        pageSize: 10,
        shopId: '' // 重要：用于后端过滤
      }
    }
  },
  mounted() {
    this.shopId = this.$route.params.id;
    this.pageParams.shopId = this.shopId;
    
    this.loadShopInfo();
    this.loadGoodsData();
  },
  methods: {
    // 1. 加载店铺信息
    loadShopInfo() {
      this.shopLoading = true;
      getShopDetail(this.shopId).then(res => {
        this.shopLoading = false;
        if (res.statusCode === '200') {
          this.shop = res.data;
        }
      }).catch(() => { this.shopLoading = false });
    },
    
    // 2. 加载商品列表
    loadGoodsData() {
      this.goodsLoading = true;
      getGoodsList(this.pageParams).then(res => {
        this.goodsLoading = false;
        if (res.statusCode === '200') {
          this.goodsList = res.data.records;
          this.total = res.data.total;
        }
      }).catch(() => { this.goodsLoading = false });
    },

    handleSizeChange(val) {
      this.pageParams.pageSize = val;
      this.loadGoodsData();
    },
    handleCurrentChange(val) {
      this.pageParams.pageNum = val;
      this.loadGoodsData();
    },
    toGoodsDetail(id) {
       // 跳转回商品详情，需要用 window.open 或者 push，这里用 push
       this.$router.push({ name: 'goodsDetail', params: { id: id } });
    },
    formatPrice(price) {
      return Number(price).toFixed(2);
    }
  }
}
</script>

<style scoped>
.shop-detail-page { 
    background-color: #f5f5f5; 
    min-height: 100vh; 
    padding-bottom: 50px; 
}
.w { 
    width: 1200px; 
    margin: 0 auto; 
}

/* 店铺头部样式 */
.shop-header-card { 
    margin-top: 20px; 
    margin-bottom: 20px; 
}
.shop-info { 
    display: flex; 
    align-items: center; 
}
.shop-avatar { 
  width: 80px; 
  height: 80px; 
  background: #ff9900; 
  color: #fff; 
  border-radius: 4px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  font-size: 40px; 
  margin-right: 20px; 
}
.shop-name { 
    margin: 0 0 10px 0; 
    font-size: 24px; 
    color: #333; 
}
.shop-desc { 
    color: #666; 
    font-size: 14px; 
    margin: 0; 
}

/* 商品列表样式 (复用 HomeGoodsList 的 CSS) */
.goods-list-wrapper { background: #fff; padding: 20px; border-radius: 8px; min-height: 500px; }
.list-header { font-size: 18px; font-weight: bold; margin-bottom: 20px; border-left: 4px solid #ff9900; padding-left: 10px; }

.grid-container { display: flex; flex-wrap: wrap; margin: 0 -10px; }
.grid-item { width: 20%; padding: 10px; box-sizing: border-box; }
.item-card { border: 1px solid #f0f0f0; border-radius: 12px; overflow: hidden; cursor: pointer; transition: all 0.2s linear; }
.item-card:hover { transform: translateY(-4px); box-shadow: 0 10px 15px rgba(0,0,0,0.07); border-color: #ff9900; }
.img-box { width: 100%; aspect-ratio: 1 / 1; background: #f9f9f9; overflow: hidden; }
.goods-img { width: 100%; height: 100%; object-fit: cover; }
.info-box { padding: 10px 12px; }
.goods-title { font-size: 14px; color: #333; line-height: 20px; height: 40px; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; margin-bottom: 8px; }
.goods-bottom { display: flex; justify-content: space-between; align-items: flex-end; }
.price-area { color: #ff5000; font-weight: bold; }
.price-area .number { font-size: 18px; }
.meta-area { font-size: 12px; color: #999; }
.pagination-container { margin-top: 30px; text-align: center; }
</style>