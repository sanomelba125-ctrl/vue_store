<template>
  <div class="settlement-box">
    <el-card shadow="always">
      <div slot="header" class="box-header">
        <span>结算明细</span>
      </div>
      
      <div class="summary-row">
        <span>已选商品</span>
        <span class="value">{{ totalCount }} 件</span>
      </div>
      
      <div class="summary-row">
        <span>商品总价</span>
        <span class="price">¥ {{ totalPrice.toFixed(2) }}</span>
      </div>
      
      <el-divider></el-divider>
      
      <div class="total-row">
        <span>应付总额:</span>
        <span class="total-price">¥ {{ totalPrice.toFixed(2) }}</span>
      </div>
      
      <div class="action-row">
        <el-button 
          type="primary" 
          class="checkout-btn" 
          :disabled="totalCount === 0"
          @click="$emit('checkout')">
          立即结算
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'CartSettlement',
  props: {
    selectedItems: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    totalCount() {
      return this.selectedItems.length;
    },
    totalPrice() {
      return this.selectedItems.reduce((sum, item) => {
        return sum + (item.goodsPrice * item.number);
      }, 0);
    }
  }
}
</script>

<style scoped>
.settlement-box {
  position: sticky; /* 悬浮关键 */
  top: 20px; 
}
.box-header { font-weight: bold; }
.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}
.price { color: #333; }
.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}
.total-price {
  color: #ff5000;
  font-size: 22px;
}
.checkout-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  background: linear-gradient(90deg, #ff9000 0%, #ff5000 100%);
  border: none;
  font-weight: bold;
}
.checkout-btn:hover { opacity: 0.9; }
.checkout-btn.is-disabled { background: #ccc; }
</style>