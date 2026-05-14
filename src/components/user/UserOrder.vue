<template>
  <div class="user-order">
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane label="全部订单" name="all"></el-tab-pane>
      <el-tab-pane label="待付款" name="0"></el-tab-pane>
      <el-tab-pane label="待发货" name="1"></el-tab-pane>
      <el-tab-pane label="待收货" name="2"></el-tab-pane>
      <el-tab-pane label="已完成" name="3"></el-tab-pane>
      <el-tab-pane label="售后/退款" name="-99"></el-tab-pane>
    </el-tabs>

    <div v-loading="loading" class="order-list">
      <div v-if="list.length === 0" class="empty-tips">暂无相关订单</div>
      
      <div v-for="item in list" :key="item.id" class="order-item">
        <div class="item-header">
          <span class="time">{{ item.createTime }}</span>
          <span class="no">订单号：{{ item.no }}</span>
          
          <el-tag 
            :type="getStatusClass(item.status)" 
            size="small" 
            effect="dark">
            {{ getStatusText(item.status) }}
          </el-tag>
          <el-button type="text" size="mini" @click="toDetail(item.id)">查看详情 ›</el-button>
        </div>
        
        <div class="item-body">
          
          <div class="col-goods">
            <div v-for="goods in item.items" :key="goods.id" class="goods-row">
              <img :src="goods.goodsPic" class="goods-img">
              
              <div class="goods-name-box">
                {{ goods.goodsName }}
              </div>
              
              <div class="goods-price-box">
                <div class="u-price">¥ {{ goods.unitPrice }}</div>
                <div class="u-num">x {{ goods.number }}</div>
              </div>
            </div>
          </div>

          <div class="col-amount">
            <div class="amount-label">实付</div>
            <div class="amount-val">¥ {{ item.totalPrice }}</div>
          </div>

          <div class="col-action">
              <template v-if="item.status === 0">
                <el-button size="mini" @click="handleCancel(item)">取消订单</el-button>
                <el-button type="danger" size="mini" class="btn-highlight" @click="handlePay(item)">去支付</el-button>
              </template>

              <template v-if="item.status === 1">
                 <el-button size="mini" @click="handleCancel(item)">取消订单</el-button>
                 <el-button size="mini" type="primary" plain disabled>待发货</el-button>
              </template>

              <template v-if="item.status === 2">
                <el-button size="mini" type="primary" class="btn-highlight" @click="handleReceive(item)">确认收货</el-button>
                <el-button size="mini" type="text" @click="toDetail(item.id)">申请退款</el-button>
              </template>

              <template v-if="item.status === 3">
                <el-button size="mini" plain disabled>交易完成</el-button>
                <el-button size="mini" type="danger" plain @click="handleDelete(item)">删除订单</el-button>
              </template>

              <template v-if="item.status === -2">
                <el-button size="mini" type="text" @click="toDetail(item.id)">查看进度</el-button>
              </template>
              <template v-if="item.status <= -3 || item.status === -1">
                 <el-button size="mini" type="info" plain disabled>
                   {{ item.status === -1 ? '已取消' : '已退款' }}
                 </el-button>
                 <el-button size="mini" type="danger" plain @click="handleDelete(item)">删除订单</el-button>
              </template>
          </div>

        </div>
        
      </div>
    </div>

    <div class="pagination-container" v-if="total > 0">
       <el-pagination
         @size-change="handleSizeChange"
         @current-change="handleCurrentChange"
         :current-page="pageParams.pageNum"
         :page-sizes="[5, 10, 20, 30]" 
         :page-size="pageParams.pageSize"
         layout="total, sizes, prev, pager, next, jumper"
         :total="total"
         background>
       </el-pagination>
    </div>

  </div>
</template>

<script>
import { getOrderList, cancelOrder, receiveOrder, queryAlipayResult, deleteOrder } from '@/api/modules/order'

export default {
  name: 'UserOrder',
  data() {
    return {
      activeName: 'all',
      loading: false,
      list: [],
      total: 0,
      pageParams: {
        pageNum: 1,
        pageSize: 5
      }
    }
  },
  mounted() {
    // 检测是否从支付宝支付完成跳回（return-url 带了 paid=1 参数）
    const paid = this.$route.query.paid
    const orderNo = this.$route.query.out_trade_no  // 支付宝 return-url 会附带此参数
    if (paid === '1' && orderNo) {
      // 主动查询支付结果，更新订单状态后再加载列表
      queryAlipayResult(orderNo).then(res => {
        if (res.statusCode === '200' && res.data) {
          this.$message.success('支付成功，订单已更新')
        }
      }).catch(() => {}).finally(() => {
        // 清除 URL 中的查询参数，避免刷新重复触发
        this.$router.replace({ path: '/user/order' })
        this.loadData()
      })
    } else {
      this.loadData()
    }
  },
  methods: {
    // 加载数据
    loadData() {
      this.loading = true
      const params = {
        pageNum: this.pageParams.pageNum,
        pageSize: this.pageParams.pageSize
      }
      // 如果不是 'all'，传入 status 参数
      if (this.activeName !== 'all') {
        params.status = parseInt(this.activeName)
      }

      getOrderList(params).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.list = res.data.records
          this.total = res.data.total
        }
      }).catch(() => { this.loading = false })
    },

    // 切换 Tab
    handleTabClick() {
      this.pageParams.pageNum = 1 
      this.loadData()
    },

    // 处理每页条数变化
    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.pageParams.pageNum = 1 
      this.loadData()
    },

    //处理页码变化
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.loadData()
    },

    // vueX状态文字辅助
    getStatusText(status) {
      return this.$store.getters.getOrderStatusText(status)
    },
    //vueX状态颜色辅助
    getStatusClass(status) {
      return this.$store.getters.getOrderStatusType(status)
    },
    // 跳转订单详情
    toDetail(id) {
      this.$router.push({ name: 'orderDetail', params: { id } })
    },

    //  取消订单
    handleCancel(item) {
      this.$confirm('确定取消该订单吗?', '提示', { type: 'warning' }).then(() => {
        cancelOrder(item.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('取消成功')
            this.loadData()
          }
        })
      }).catch(()=>{})
    },

    // 确认收货
    handleReceive(item) {
      this.$confirm('确认已收到商品?', '提示', { type: 'info' }).then(() => {
        receiveOrder(item.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('已确认收货')
            this.loadData()
          }
        })
      }).catch(()=>{})
    },

    // 删除订单
    handleDelete(item) {
      this.$confirm('删除后无法恢复，确定删除该订单吗？', '删除确认', {
        type: 'warning',
        confirmButtonText: '确定删除',
        confirmButtonClass: 'el-button--danger'
      }).then(() => {
        deleteOrder(item.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('订单已删除')
            // 如果当前页只剩 1 条且不是第 1 页，先退到上一页再加载
            if (this.list.length === 1 && this.pageParams.pageNum > 1) {
              this.pageParams.pageNum -= 1
            }
            this.loadData()
          } else {
            this.$message.error(res.message)
          }
        })
      }).catch(() => {})
    }
  }
}
</script>
<style scoped>
.user-order {
  background: #fff;
  min-height: 500px;
}
.order-item {
  border: 1px solid #eee;
  margin-bottom: 20px;
  border-radius: 4px;

  transition: all 0.2s;
}
/* 鼠标悬停时 */
.order-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.item-header {
  background: #f9f9f9;
  padding: 10px 15px;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
  border-bottom: 1px solid #eee;
}
.item-header .time { margin-right: 20px; }
.item-header .status { font-weight: bold; }


.item-body {
  display: flex; 
  /* 让所有列高度拉伸一致，保证分割线是一整条 */
  align-items: stretch; 
}

/* 商品列  */
.col-goods {
  flex: 1; /* 占据剩余空间 */
  display: flex;
  flex-direction: column; 
  justify-content: center;
}

.goods-row {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px dashed #f0f0f0;
}
.goods-row:last-child {
  border-bottom: none;
}

.goods-img {
  width: 70px;
  height: 70px;
  border-radius: 4px;
  margin-right: 15px;
  border: 1px solid #f0f0f0;
  object-fit: cover;
}

.goods-name-box {
  flex: 1; /* 商品名占据中间 */
  font-size: 14px;
  color: #333;
  margin-right: 20px;
  line-height: 1.4;
}

.goods-price-box {
  width: 100px;
  text-align: right;
  color: #999;
}
.u-price { color: #333; font-weight: bold; margin-bottom: 4px; }
.u-num { font-size: 12px; }

/* 实付金额列 */
.col-amount {
  width: 120px;
  border-left: 1px solid #eee;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0 10px;
}
.amount-label { font-size: 12px; color: #999; margin-bottom: 5px; }
.amount-val { font-size: 16px; font-weight: bold; color: #F56C6C; }

/* 操作按钮列 */
.col-action {
  width: 130px;
  border-left: 1px solid #eee;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 10px;
}

/* 让按钮有一点间距 */
.col-action .el-button {
  margin-left: 0;
  margin-bottom: 8px;
  width: 80px; /* 固定按钮宽度，看起来更整齐 */
}
.col-action .el-button:last-child {
  margin-bottom: 0;
}
/* 重点按钮样式 */
.btn-highlight {
  font-weight: bold;
}

.pagination-container {
  text-align: center;
  margin-top: 30px;
  padding-bottom: 20px;
}
.empty-tips { text-align: center; color: #999; padding: 50px 0; }
</style>