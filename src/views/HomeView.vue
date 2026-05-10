<template>
  <div class="home-container">
    <nav-bar />
    
    <div class="main-content">
      <home-search @search="onSearch" />
      
      <div class="banner-area">
        <home-category @category-click="onCategoryClick" />
        
        <div class="banner-wrapper">
           <home-banner />
        </div>
      </div>
      
      <home-goods-list ref="goodsListRef" />
    </div>

    <el-dialog title="店铺搜索结果" :visible.sync="shopDialogVisible" width="600px">
        <el-table :data="shopResults" v-loading="shopLoading">
            <el-table-column property="shopname" label="店铺名称"></el-table-column>
            <el-table-column property="telephone" label="电话"></el-table-column>
            <el-table-column label="操作">
                <template slot-scope="scope">
                    <el-button type="text" @click="toShop(scope.row.id)">进入店铺</el-button>
                </template>
            </el-table-column>
        </el-table>
    </el-dialog>
  </div>
</template>

<script>
import HomeBanner from '@/components/home/HomeBanner'
import HomeGoodsList from '@/components/home/HomeGoodsList'
import HomeSearch from '@/components/home/HomeSearch'
import NavBar from '@/components/common/NavBar'
import HomeCategory from '@/components/home/HomeCategory'
import { getShopList } from '@/api/modules/shop'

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
      // 店铺搜索相关数据
        shopDialogVisible: false,
        shopResults: [],
        shopLoading: false
    }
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
          this.shopDialogVisible = true;// 打开弹窗
          this.shopLoading = true;
          //调用后端 shop list 接口
          getShopList({ name: keyword, pageNum: 1, pageSize: 100 }).then(res => {
              this.shopLoading = false;
              if (res.statusCode === '200') {
                  this.shopResults = res.data.records;
              }
          }).catch(() => { this.shopLoading = false; });
      },
      toShop(id) {
          this.shopDialogVisible = false;
          this.$router.push(`/shop/${id}`);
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
.banner-area {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.banner-wrapper {
  flex: 1; /* 占据剩余宽度 */
  margin-left: 10px; /* 和分类栏有点间距 */
  overflow: hidden; /* 防止溢出 */
}
</style>