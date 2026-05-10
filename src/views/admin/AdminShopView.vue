<template>
  <div class="page-container">
    <el-tabs type="border-card" v-model="activeName">
      
      <el-tab-pane label="店铺列表" name="shopList">
        <div class="filter-container">
          <el-input v-model="shopQuery.name" placeholder="店铺名称" 
          style="width: 200px;" @keyup.enter.native="handleShopSearch" clearable></el-input>
          
          <el-button 
            type="primary" 
            icon="el-icon-search"
            @click="handleShopSearch">
            搜索店铺
          </el-button>

        </div>
        
        <el-table :data="shopList" v-loading="shopLoading" border>
          <el-table-column prop="shopname" label="店铺名称"></el-table-column>
          <el-table-column prop="address" label="地址"></el-table-column>
          <el-table-column prop="telephone" label="电话"></el-table-column>
          <el-table-column prop="createTime" label="创建时间"></el-table-column>
          <el-table-column label="操作" align="center">
            
            <template slot-scope="scope">
              <el-button 
              type="primary" 
              @click="viewGoods(scope.row.id)">
                查看旗下商品
              </el-button>
            </template>

          </el-table-column>
        </el-table>
        
        <div class="pagination-container">
           <el-pagination
             @size-change="handleShopSizeChange"
             @current-change="handleShopCurrentChange"
             :current-page="shopQuery.pageNum"
             :page-sizes="[10, 20, 30, 50]"
             :page-size="shopQuery.pageSize"
             layout="total, sizes, prev, pager, next, jumper"
             :total="shopTotal"
             background>
           </el-pagination>
        </div>
      </el-tab-pane>

      <el-tab-pane label="商品预览" name="goodsPreview" :disabled="!currentShopId">
         <div class="filter-container">
            <el-button type="primary" icon="el-icon-back" @click="activeName = 'shopList'">
              返回店铺列表
            </el-button>
         </div>
         
         <el-table :data="goodsList" v-loading="goodsLoading" border>
            <el-table-column label="图片" width="80">
               <template slot-scope="scope">
                 <img :src="scope.row.pic" style="width: 50px; height: 50px; object-fit: cover;">
               </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" show-overflow-tooltip></el-table-column>
            <el-table-column prop="price" label="价格" width="100">
               <template slot-scope="scope">¥ {{ scope.row.price }}</template>
            </el-table-column>
            <el-table-column prop="inventory" label="库存" width="100"></el-table-column>
            <el-table-column label="状态" width="100">
               <template slot-scope="scope">
                 {{ scope.row.status === 1 ? '上架' : '下架' }}
               </template>
            </el-table-column>
         </el-table>
         
         <div class="pagination-container">
            <el-pagination
              @size-change="handleGoodsSizeChange"
              @current-change="handleGoodsCurrentChange"
              :current-page="goodsQuery.pageNum"
              :page-sizes="[10, 20, 30, 50]"
              :page-size="goodsQuery.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="goodsTotal"
              background>
            </el-pagination>
         </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { getShopList } from '@/api/modules/shop'
import { getGoodsList } from '@/api/modules/goods'

export default {
  name: 'AdminShopView',
  data() {
    return {
      activeName: 'shopList', // 默认 Tab

      // 店铺数据
      shopList: [],
      shopTotal: 0,
      shopLoading: false,
      shopQuery: { pageNum: 1, pageSize: 10, name: '' },

      // 商品数据
      currentShopId: '',
      goodsList: [],
      goodsTotal: 0,
      goodsLoading: false,
      goodsQuery: { pageNum: 1, pageSize: 10, shopId: '' }
    }
  },
  mounted() {
    this.loadShops()
  },
  methods: {
    // --- 店铺相关方法 ---
    loadShops() {
      this.shopLoading = true
      getShopList(this.shopQuery).then(res => {
        this.shopLoading = false
        if (res.statusCode === '200') {
          this.shopList = res.data.records
          this.shopTotal = res.data.total
        }
      })
    },
    handleShopSearch() {
      this.shopQuery.pageNum = 1
      this.loadShops()
    },
    handleShopSizeChange(val) {
      this.shopQuery.pageSize = val
      this.loadShops()
    },
    handleShopCurrentChange(val) {
      this.shopQuery.pageNum = val
      this.loadShops()
    },

    // --- 商品相关方法 ---
    viewGoods(shopId) {
      this.currentShopId = shopId
      this.goodsQuery.shopId = shopId
      this.goodsQuery.pageNum = 1
      this.loadGoods()
      // 自动切换到商品 Tab
      this.activeName = 'goodsPreview'
    },
    loadGoods() {
      this.goodsLoading = true
      getGoodsList(this.goodsQuery).then(res => {
        this.goodsLoading = false
        if (res.statusCode === '200') {
          this.goodsList = res.data.records
          this.goodsTotal = res.data.total
        }
      })
    },
    handleGoodsSizeChange(val) {
      this.goodsQuery.pageSize = val
      this.loadGoods()
    },
    handleGoodsCurrentChange(val) {
      this.goodsQuery.pageNum = val
      this.loadGoods()
    }
  }
}
</script>

<style scoped>
.page-container { background: #fff; padding: 20px; border-radius: 4px; }
.filter-container { margin-bottom: 20px; }
.pagination-container { margin-top: 20px; text-align: center; }
</style>