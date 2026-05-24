<template>
  <div class="order-detail-page">
    <nav-bar />

    <div class="w" v-loading="loading">
      <!-- 顶部导航 -->
      <div class="page-header">
        <el-button icon="el-icon-arrow-left" size="small" @click="$router.go(-1)">返回订单列表</el-button>
        <span class="title">订单详情</span>
      </div>

      <template v-if="order.id">
        <!-- 订单状态卡片 -->
        <div class="status-card">
          <div class="status-icon-wrap">
            <i :class="statusIcon" class="status-icon"></i>
          </div>
          <div class="status-info">
            <div class="status-text">{{ getStatusText(order.status) }}</div>
            <div class="status-desc" v-if="order.status !== 0">{{ statusDesc }}</div>
            <!-- 待支付倒计时 -->
            <div class="countdown-wrap" v-if="order.status === 0">
              <span class="countdown-label">请在</span>
              <span class="countdown-time" :class="{ urgent: countdownSeconds < 300 }">{{ countdownDisplay }}</span>
              <span class="countdown-label">内完成支付，超时订单将自动取消</span>
            </div>
          </div>
          <div class="status-actions">
            <template v-if="order.status === 0">
              <el-button type="danger" size="small" @click="handlePay">去支付</el-button>
              <el-button size="small" @click="handleCancel">取消订单</el-button>
            </template>
            <template v-if="order.status === 1">
              <el-button size="small" @click="handleCancel">取消订单</el-button>
            </template>
            <template v-if="order.status === 2">
              <el-button type="primary" size="small" @click="handleReceive">确认收货</el-button>
              <el-button size="small" @click="showRefundPanel = true">申请退款</el-button>
            </template>
            <template v-if="order.status === 3">
              <el-button size="small" @click="showRefundPanel = true">申请退款</el-button>
              <el-button type="danger" plain size="small" @click="handleDelete">删除订单</el-button>
            </template>
            <template v-if="order.status === -1 || (order.status <= -3 && order.status !== -5)">
              <el-button type="danger" plain size="small" @click="handleDelete">删除订单</el-button>
            </template>
            <!-- 退款驳回：可重新申请退款或删除 -->
            <template v-if="order.status === -5">
              <el-button size="small" @click="showRefundPanel = true">重新申请退款</el-button>
              <el-button type="danger" plain size="small" @click="handleDelete">删除订单</el-button>
            </template>
          </div>
        </div>

        <!-- 退款信息卡片（有退款相关内容时显示） -->
        <div class="info-card refund-card" v-if="order.refund || order.refundAdmin">
          <div class="card-title"><i class="el-icon-warning-outline"></i> 售后 / 退款信息</div>
          <div class="refund-timeline">
            <div class="timeline-item" v-if="order.refund">
              <div class="tl-dot user-dot"></div>
              <div class="tl-content">
                <div class="tl-label">我的退款申请</div>
                <div class="tl-text">{{ order.refund }}</div>
              </div>
            </div>
            <div class="timeline-item" v-if="order.refundAdmin">
              <div class="tl-dot shop-dot"></div>
              <div class="tl-content">
                <div class="tl-label">商家处理结果</div>
                <div class="tl-text">{{ order.refundAdmin }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 申请退款面板 -->
        <div class="info-card refund-apply-card" v-if="showRefundPanel">
          <div class="card-title"><i class="el-icon-edit-outline"></i> 申请退款</div>
          <el-input
            type="textarea"
            v-model="refundReason"
            placeholder="请详细描述退款原因（必填）"
            :rows="3"
            style="margin-bottom: 12px;">
          </el-input>
          <div class="refund-btns">
            <el-button size="small" @click="showRefundPanel = false; refundReason = ''">取消</el-button>
            <el-button type="primary" size="small" @click="submitRefund">提交申请</el-button>
          </div>
        </div>

        <!-- 收货地址 -->
        <div class="info-card">
          <div class="card-title"><i class="el-icon-location-outline"></i> 收货信息</div>
          <div class="addr-row">
            <span class="addr-name">{{ order.receiverName }}</span>
            <span class="addr-mobile">{{ order.receiverMobile }}</span>
          </div>
          <div class="addr-detail">{{ order.receiverAddress }}</div>
        </div>

        <!-- 商品列表 -->
        <div class="info-card">
          <div class="card-title"><i class="el-icon-goods"></i> 商品信息</div>
          <div class="goods-list">
            <div class="goods-row" v-for="item in order.items" :key="item.id">
              <img :src="item.goodsPic" class="goods-img" />
              <div class="goods-name">{{ item.goodsName }}</div>
              <div class="goods-price">
                <span class="unit-price">¥{{ item.unitPrice }}</span>
                <span class="qty">× {{ item.number }}</span>
              </div>
              <div class="goods-subtotal">¥{{ (item.unitPrice * item.number).toFixed(2) }}</div>
            </div>
          </div>
          <div class="total-row">
            <span>实付金额：</span>
            <span class="total-price">¥{{ order.totalPrice }}</span>
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="info-card">
          <div class="card-title"><i class="el-icon-document"></i> 订单信息</div>
          <div class="meta-list">
            <div class="meta-row">
              <span class="meta-label">订单编号</span>
              <span class="meta-value">{{ order.no }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">下单时间</span>
              <span class="meta-value">{{ order.createTime }}</span>
            </div>
            <div class="meta-row" v-if="order.payTime">
              <span class="meta-label">支付时间</span>
              <span class="meta-value">{{ order.payTime }}</span>
            </div>
            <div class="meta-row" v-if="order.cancelReason">
              <span class="meta-label">取消原因</span>
              <span class="meta-value cancel-reason">{{ order.cancelReason }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import NavBar from '@/components/common/NavBar'
import { getOrderDetail, cancelOrder, receiveOrder, applyRefund, deleteOrder } from '@/api/modules/order'
import { postForm } from '@/api/axios'

export default {
  name: 'OrderDetail',
  components: { NavBar },
  data() {
    return {
      loading: false,
      order: {},
      showRefundPanel: false,
      refundReason: '',
      countdownSeconds: 0,
      countdownTimer: null
    }
  },
  computed: {
    statusIcon() {
      const map = {
        0: 'el-icon-time',
        1: 'el-icon-sell',
        2: 'el-icon-truck',
        3: 'el-icon-circle-check',
        '-1': 'el-icon-circle-close',
        '-2': 'el-icon-loading',
        '-3': 'el-icon-refresh-left',
        '-4': 'el-icon-refresh-left',
        '-5': 'el-icon-warning'
      }
      return map[this.order.status] || 'el-icon-document'
    },
    statusDesc() {
      const map = {
        0: '',
        1: '商家正在备货，请耐心等待',
        2: '商品已发出，请注意查收',
        3: '交易已完成，感谢您的购买',
        '-1': '订单已取消',
        '-2': '退款申请已提交，等待商家审核',
        '-3': '退款已成功，款项将原路退回',
        '-4': '订单已被强制退单',
        '-5': '商家驳回了您的退款申请，如有异议可重新申请'
      }
      return map[this.order.status] || ''
    },
    countdownDisplay() {
      if (this.countdownSeconds <= 0) return '00:00'
      const m = Math.floor(this.countdownSeconds / 60)
      const s = this.countdownSeconds % 60
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    }
  },
  mounted() {
    this.loadDetail()
  },
  beforeDestroy() {
    this.clearCountdown()
  },
  methods: {
    loadDetail() {
      this.loading = true
      getOrderDetail(this.$route.params.id).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.order = res.data
          // 待支付状态启动倒计时
          if (this.order.status === 0) {
            this.startCountdown()
          }
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => { this.loading = false })
    },
    // 倒计时：30分钟从下单时间开始
    startCountdown() {
      this.clearCountdown()
      const LIMIT = 30 * 60 // 30分钟，单位秒
      const createMs = new Date(this.order.createTime.replace(/-/g, '/')).getTime()
      const elapsed = Math.floor((Date.now() - createMs) / 1000)
      this.countdownSeconds = Math.max(LIMIT - elapsed, 0)

      if (this.countdownSeconds <= 0) {
        this.autoCancel()
        return
      }

      this.countdownTimer = setInterval(() => {
        this.countdownSeconds--
        if (this.countdownSeconds <= 0) {
          this.clearCountdown()
          this.autoCancel()
        }
      }, 1000)
    },
    clearCountdown() {
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer)
        this.countdownTimer = null
      }
    },
    autoCancel() {
      // 倒计时归零，自动取消订单
      cancelOrder(this.order.id).then(res => {
        if (res.statusCode === '200') {
          this.$message.warning('订单超时未支付，已自动取消')
          this.loadDetail()
        }
      })
    },
    getStatusText(status) {
      return this.$store.getters.getOrderStatusText(status)
    },
    handleCancel() {
      this.$confirm('确定取消该订单吗？', '提示', { type: 'warning' }).then(() => {
        cancelOrder(this.order.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('订单已取消')
            this.loadDetail()
          }
        })
      }).catch(() => {})
    },
    handlePay() {
      this.$confirm('即将跳转到支付宝收银台进行支付，确认？', '支付', { type: 'success' }).then(() => {
        const payWindow = window.open('', '_blank')
        if (!payWindow) {
          this.$message.error('请允许浏览器弹出新窗口，再重试支付')
          return
        }
        payWindow.document.write('<p style="font-family:sans-serif;padding:30px;">正在跳转到支付宝收银台，请稍候...</p>')
        postForm('/api/alipay/pay', {
          orderNo: this.order.no,
          totalAmount: this.order.totalPrice,
          subject: `商城订单-${this.order.no}`
        }).then(htmlContent => {
          if (!htmlContent) { payWindow.close(); this.$message.error('支付请求失败'); return }
          payWindow.document.open()
          payWindow.document.write(htmlContent)
          payWindow.document.close()
        }).catch(() => { payWindow.close(); this.$message.error('支付请求失败') })
      }).catch(() => {})
    },
    handleReceive() {
      this.$confirm('确认已收到商品？', '提示', { type: 'info' }).then(() => {
        receiveOrder(this.order.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('已确认收货')
            this.loadDetail()
          }
        })
      }).catch(() => {})
    },
    submitRefund() {
      if (!this.refundReason.trim()) {
        this.$message.warning('请填写退款原因')
        return
      }
      applyRefund(this.order.id, this.refundReason).then(res => {
        if (res.statusCode === '200') {
          this.$message.success('退款申请已提交')
          this.showRefundPanel = false
          this.refundReason = ''
          this.loadDetail()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    handleDelete() {
      this.$confirm('删除后无法恢复，确定删除该订单吗？', '删除确认', {
        type: 'warning',
        confirmButtonText: '确定删除',
        confirmButtonClass: 'el-button--danger'
      }).then(() => {
        deleteOrder(this.order.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('订单已删除')
            this.$router.replace('/user/order')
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
.order-detail-page {
  background: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 50px;
}
.w {
  width: 900px;
  margin: 0 auto;
}

/* 顶部导航 */
.page-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 0 16px;
}
.page-header .title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

/* 通用卡片 */
.info-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px 24px;
  margin-bottom: 16px;
}
.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}
.card-title i {
  margin-right: 6px;
  color: #ff5000;
}

/* 状态卡片 */
.status-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 20px;
}
.status-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #fff5f0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.status-icon {
  font-size: 28px;
  color: #ff5000;
}
.status-info {
  flex: 1;
}
.status-text {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}
.status-desc {
  font-size: 13px;
  color: #999;
}
.countdown-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.countdown-label {
  font-size: 13px;
  color: #999;
}
.countdown-time {
  font-size: 22px;
  font-weight: 700;
  color: #ff5000;
  font-variant-numeric: tabular-nums;
  letter-spacing: 1px;
  min-width: 60px;
  text-align: center;
}
.countdown-time.urgent {
  color: #e4393c;
  animation: pulse 1s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}
.status-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

/* 退款信息卡片 */
.refund-card {
  border-left: 4px solid #E6A23C;
}
.refund-timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.timeline-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.tl-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-top: 4px;
  flex-shrink: 0;
}
.user-dot { background: #409EFF; }
.shop-dot { background: #67C23A; }
.tl-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}
.tl-text {
  font-size: 14px;
  color: #555;
  line-height: 1.6;
}

/* 申请退款面板 */
.refund-apply-card {
  border-left: 4px solid #409EFF;
}
.refund-btns {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 收货地址 */
.addr-row {
  margin-bottom: 6px;
}
.addr-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-right: 16px;
}
.addr-mobile {
  font-size: 14px;
  color: #666;
}
.addr-detail {
  font-size: 13px;
  color: #888;
}

/* 商品列表 */
.goods-list {
  margin-bottom: 16px;
}
.goods-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px dashed #f0f0f0;
}
.goods-row:last-child {
  border-bottom: none;
}
.goods-img {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #f0f0f0;
  margin-right: 14px;
  flex-shrink: 0;
}
.goods-name {
  flex: 1;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}
.goods-price {
  width: 120px;
  text-align: center;
  font-size: 13px;
  color: #999;
}
.unit-price {
  margin-right: 6px;
}
.goods-subtotal {
  width: 90px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #e4393c;
}
.total-row {
  text-align: right;
  font-size: 14px;
  color: #666;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
.total-price {
  font-size: 20px;
  font-weight: 700;
  color: #e4393c;
  margin-left: 8px;
}

/* 订单信息 */
.meta-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.meta-row {
  display: flex;
  font-size: 13px;
}
.meta-label {
  width: 80px;
  color: #999;
  flex-shrink: 0;
}
.meta-value {
  color: #333;
}
.cancel-reason {
  color: #E6A23C;
}
</style>
