<template>
  <div class="cart-page">
    <nav-bar />

    <div class="w">
      <h2 class="page-title">我的购物车</h2>
      
      <div class="cart-container" v-loading="loading">
        <div class="cart-left">
          
          <div class="cart-filter-bar">
            
            <div class="left-tools">
              <el-checkbox 
                v-model="isAllChecked" 
                :indeterminate="isIndeterminate"
                @change="handleGlobalCheckAll">
                全选
              </el-checkbox>

              <el-button 
                type="danger" 
                size="mini" 
                style="margin-left: 15px;"
                @click="handleBatchDelete">
                删除选中
              </el-button>
            </div>

            <div class="right-search">
              <el-input 
                v-model="query.keyword" 
                placeholder="搜索购物车商品" 
                style="width: 250px;" 
                size="small"
                clearable 
                @clear="handleSearch"
                @keyup.enter.native="handleSearch">
                <el-button slot="append" icon="el-icon-search" @click="handleSearch"></el-button>
              </el-input>
            </div>

          </div>

          <cart-list 
            :list="cartList" 
            @selection-change="handleSelectionChange"
            @update-number="handleUpdateNumber"
            @delete="handleDelete"
          />
        </div>

        <div class="cart-right">
          <cart-settlement 
            :selectedItems="selectedItems"
            @checkout="handleCheckout" 
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CartList from '@/components/cart/CartList'
import CartSettlement from '@/components/cart/CartSettlement'
import NavBar from '@/components/common/NavBar'
import { getCartList, updateCartNumber, deleteCart } from '@/api/modules/cart'

export default {
  name: 'Cart',
  components: {
    NavBar, 
    CartList,
    CartSettlement
  },
  data() {
    return {
      loading: false,
      cartList: [], 
      // 选中项
      selectedItems: [], 
      // 全选状态
      isAllChecked: false,
      isIndeterminate: false,
      // 搜索参数
      query: {
        keyword: ''
      }
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.loading = true;
      getCartList(this.query).then(res => {
        this.loading = false;
        if(res.statusCode === '200') {
          // 给每个商品补上 checked 属性
          const list = res.data.map(item => {
            item.checked = false; 
            return item;
          });
          this.cartList = list;       
          // 每次重载数据后，重置全选状态
          this.isAllChecked = false;
          this.isIndeterminate = false;
          this.selectedItems = [];
        }
      }).catch(() => { this.loading = false });
    },
    // 搜索事件
    handleSearch() {
      this.init();
    },

    // 全选逻辑
    handleGlobalCheckAll(val) {
      this.cartList.forEach(item => {
        item.checked = val;
      });
      this.isIndeterminate = false;
    },

    // 批量删除
    handleBatchDelete() {
      if (this.selectedItems.length === 0) {
        this.$message.warning('请先选择要删除的商品');
        return;
      }
      this.$confirm(`确认删除选中的 ${this.selectedItems.length} 件商品吗?`, '提示', { 
        type: 'warning', 
        confirmButtonText: '确定删除'
      }).then(() => {
        const ids = this.selectedItems.map(item => item.id).join(',');
        deleteCart(ids).then(res => {
          if(res.statusCode === '200') {
            this.$message.success('删除成功');
            this.init(); 
            this.$store.dispatch('fetchUserInfo');
          }
        });
      }).catch(() => {});
    },
    // 处理列表选中变化
    handleSelectionChange(items) {
      this.selectedItems = items;
      const totalCount = this.cartList.length;
      const checkedCount = items.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < totalCount;
      this.isAllChecked = checkedCount === totalCount && totalCount > 0;
    },
    // 处理数量变更
    handleUpdateNumber({ id, number }) {
      updateCartNumber(id, number).then(res => {
        if(res.statusCode === '200') {
           const item = this.cartList.find(i => i.id === id);
           if(item) item.number = number;
           this.$store.dispatch('fetchUserInfo');
        }
      });
    },
    // 处理删除
    handleDelete(id) {
      this.$confirm('确认将该商品移除购物车?', '提示', { type: 'warning' }).then(() => {
        deleteCart(id).then(res => {
          if(res.statusCode === '200') {
              this.$message.success('删除成功');
              // 重新加载数据
              this.init(); 
              // 清空选中里已删除的项
              this.selectedItems = this.selectedItems.filter(i => i.id !== id);
              this.$store.dispatch('fetchUserInfo');
          }
        });
      }).catch(() => {});
    },
    // 结算点击
    handleCheckout() {
      // 构造临时数据
      const data = {
          source: 'cart',
          items: this.selectedItems // 购物车页面选中的商品对象数组
      };
      sessionStorage.setItem('checkout_data', JSON.stringify(data));
      this.$router.push('/order/confirm');
    }
  }
}
</script>

<style scoped>
.cart-page {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 50px;
}
.w {
  width: 1200px;
  margin: 0 auto;
  /* 去掉 padding-top，nav-bar 有下边距 */
}
.page-title {
  margin-bottom: 20px;
  font-size: 24px;
  color: #333;
  padding-top: 20px;
}
.cart-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-start; /* 顶部对齐 */
}
.cart-left {
  width: 900px; /* 左侧宽度 */
}
.cart-right {
  width: 280px; /* 右侧宽度 */
}
/* 工具栏样式 */
.cart-filter-bar {
  background: #fff;
  padding: 15px 20px;
  margin-bottom: 20px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
}
.left-tools { display: flex; align-items: center; gap: 20px; }
</style>