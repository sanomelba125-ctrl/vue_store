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
                <el-button size="mini" type="text" @click="openRefundDialog(item)">申请退款</el-button>
              </template>

              <template v-if="item.status === 3">
                <el-button size="mini" plain disabled>交易完成</el-button>
                <el-button size="mini" type="text" @click="openRefundDialog(item)">申请退款</el-button>
                <el-button size="mini" type="danger" plain @click="handleDelete(item)">删除订单</el-button>
              </template>

              <template v-if="item.status === -2">
                <el-button size="mini" type="text" disabled>退款审核中</el-button>
              </template>
              <template v-if="item.status <= -3 || item.status === -1">
                 <el-button size="mini" type="info" plain disabled>
                   {{ item.status === -1 ? '已取消' : '已退款' }}
                 </el-button>
                 <el-button size="mini" type="danger" plain @click="handleDelete(item)">删除订单</el-button>
              </template>
          </div>

        </div>
        
        <div v-if="item.status < -1 ||(item.status === 3 && item.refundAdmin)" class="refund-info">
           <div v-if="item.refund">我的退款理由: {{ item.refund }}</div>
           <div v-if="item.refundAdmin">商家处理结果: {{ item.refundAdmin }}</div>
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

    <el-dialog title="申请退款" :visible.sync="refundVisible" width="400px">
      <el-form label-width="80px">
        <el-form-item label="退款原因">
          <el-input 
            type="textarea" 
            v-model="refundReason" 
            placeholder="请详细描述退款原因（必填）"
            :rows="3">
          </el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="refundVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitRefund">提交申请</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
import { getOrderList, cancelOrder, receiveOrder, payOrder, applyRefund, queryAlipayResult, deleteOrder } from '@/api/modules/order'
import { postForm } from '@/api/axios'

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
      },
      // 退款弹窗数据
      refundVisible: false,
      refundReason: '',
      currentOrder: null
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

    //  支付
    handlePay(item) {
      this.$confirm('即将跳转到支付宝收银台进行支付，确认？', '支付', { type: 'success' }).then(() => {
        // 先同步打开一个新窗口，避免被浏览器当作弹窗拦截
        const payWindow = window.open('', '_blank')
        if (!payWindow) {
          this.$message.error('请允许浏览器弹出新窗口，再重试支付')
          return
        }
        payWindow.document.write('<p style="font-family:sans-serif;padding:30px;">正在跳转到支付宝收银台，请稍候...</p>')

        // 发起支付请求，后端返回一段自动提交的表单 HTML
        postForm('/api/alipay/pay', {
          orderNo: item.no,
          totalAmount: item.totalPrice,
          subject: `商城订单-${item.no}`
        }).then(htmlContent => {
          if (!htmlContent) {
            payWindow.close()
            this.$message.error('支付请求失败：未收到支付表单')
            return
          }
          // 把后端返回的 form 写入新窗口，浏览器会自动提交到支付宝
          payWindow.document.open()
          payWindow.document.write(htmlContent)
          payWindow.document.close()
        }).catch(err => {
          console.error('支付请求失败:', err)
          payWindow.close()
          this.$message.error('支付请求失败')
        })
      }).catch(() => {})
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

    // 打开退款弹窗
    openRefundDialog(item) {
      this.currentOrder = item
      this.refundReason = ''
      this.refundVisible = true
    },

    //  提交退款
    submitRefund() {
      if (!this.refundReason.trim()) {
        this.$message.warning('请填写退款原因')
        return
      }
      applyRefund(this.currentOrder.id, this.refundReason).then(res => {
        if (res.statusCode === '200') {
          this.$message.success('退款申请已提交')
          this.refundVisible = false
          this.loadData()
        } else {
          this.$message.error(res.message)
        }
      })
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

.refund-info {
  background: #fff8e6;
  padding: 8px 15px;
  font-size: 12px;
  color: #E6A23C;
  border-top: 1px solid #fff0c2;
}

.pagination-container {
  text-align: center;
  margin-top: 30px;
  padding-bottom: 20px;
}
.empty-tips { text-align: center; color: #999; padding: 50px 0; }
</style>