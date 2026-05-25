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
              <el-button type="primary" size="small" @click="openReviewDialog">
                <i class="el-icon-edit"></i> 评价商品
              </el-button>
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

    <!-- 评价商品弹窗 -->
    <el-dialog title="评价商品" :visible.sync="showReviewDialog" width="700px">
      <div class="review-list">
        <div class="review-item" v-for="(item, index) in reviewItems" :key="item.id">
          <div class="review-goods-info">
            <img :src="item.pic" class="review-goods-img" />
            <span class="review-goods-name">{{ item.name }}</span>
          </div>
          <div v-if="item.submitted" class="review-submitted" style="display: flex; align-items: center;">
            <el-tag type="success"><i class="el-icon-check"></i> 评价已提交，感谢您的反馈！</el-tag>
            <el-button size="small" type="primary" plain @click="openAppendDialog(item)" style="margin-left: 15px;" v-if="!item.hasAppended">追加评价</el-button>
            <el-tag type="info" style="margin-left: 15px;" v-else>已追评</el-tag>
          </div>
          <div v-else class="review-form">
            <div class="review-row">
              <span class="review-label">评分：</span>
              <el-rate v-model="item.rating" :colors="['#99A9BF', '#F7BA2A', '#FF9900']"></el-rate>
            </div>
            <div class="review-row">
              <el-input type="textarea" v-model="item.content" placeholder="分享你的使用体验吧..." :rows="3"></el-input>
            </div>
            <div class="review-row">
              <el-upload
                action="http://localhost:8888/store/file/upload"
                :headers="uploadHeaders"
                list-type="picture-card"
                :on-success="(res) => handleUploadSuccess(res, index)"
                :on-remove="(file) => handleRemove(file, index)">
                <i class="el-icon-plus"></i>
              </el-upload>
            </div>
            <div class="review-row" style="text-align: right;">
              <el-button type="primary" size="small" @click="submitSingleReview(item)" :loading="item.loading">提交评价</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 追加评价弹窗 -->
    <el-dialog title="追加评价" :visible.sync="showAppendDialog" width="600px">
      <div v-loading="appendLoading">
        <el-input type="textarea" v-model="appendData.content" placeholder="使用一段时间后，有什么新发现？" :rows="4"></el-input>
        <div style="margin-top: 15px;">
          <el-upload
            action="http://localhost:8888/store/file/upload"
            :headers="uploadHeaders"
            list-type="picture-card"
            :on-success="handleAppendUploadSuccess"
            :on-remove="handleAppendRemove">
            <i class="el-icon-plus"></i>
          </el-upload>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showAppendDialog = false">取 消</el-button>
        <el-button type="primary" @click="submitAppendReview" :loading="appendSubmitLoading">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import NavBar from '@/components/common/NavBar'
import { getOrderDetail, cancelOrder, receiveOrder, applyRefund, deleteOrder } from '@/api/modules/order'
import { submitReview, getReviewByOrderItem, appendReview } from '@/api/modules/review'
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
      countdownTimer: null,
      showReviewDialog: false,
      reviewItems: [],
      uploadHeaders: {
        Authorization: localStorage.getItem('token') || ''
      },
      showAppendDialog: false,
      appendLoading: false,
      appendSubmitLoading: false,
      appendData: {
        reviewId: '',
        content: '',
        images: [],
        itemRef: null
      }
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
    openReviewDialog() {
      this.reviewItems = this.order.items.map(item => {
        const rvItem = {
          id: item.id,
          goodsId: item.goodsId,
          pic: item.goodsPic,
          name: item.goodsName,
          rating: 5,
          content: '',
          images: [],
          loading: false,
          submitted: false,
          hasAppended: false
        }
        this.checkItemReviewedStatus(rvItem)
        return rvItem
      })
      this.showReviewDialog = true
    },
    async checkItemReviewedStatus(item) {
      if (!item.submitted) {
        try {
          const res = await getReviewByOrderItem(item.id)
          if (res.statusCode === '200' && res.data) {
            item.submitted = true
            item.hasAppended = !!res.data.appendContent
          }
        } catch (e) {
          // ignore
        }
      }
    },
    openAppendDialog(item) {
      this.showAppendDialog = true
      this.appendLoading = true
      getReviewByOrderItem(item.id).then(res => {
        this.appendLoading = false
        if (res.statusCode === '200' && res.data) {
          if (res.data.appendContent) {
            this.$message.warning('已经追加过评价了')
            item.hasAppended = true
            this.showAppendDialog = false
            return
          }
          this.appendData.reviewId = res.data.id
          this.appendData.content = ''
          this.appendData.images = []
          this.appendData.itemRef = item
        } else {
          this.$message.error('无法获取评价记录')
          this.showAppendDialog = false
        }
      }).catch(() => { this.appendLoading = false })
    },
    handleAppendUploadSuccess(res) {
      if (res.statusCode === '200') {
        this.appendData.images.push(res.data)
      } else {
        this.$message.error(res.message)
      }
    },
    handleAppendRemove(file) {
      const url = file.response ? file.response.data : file.url
      this.appendData.images = this.appendData.images.filter(img => img !== url)
    },
    submitAppendReview() {
      if (!this.appendData.content.trim()) {
        this.$message.warning('请输入追评内容')
        return
      }
      this.appendSubmitLoading = true
      appendReview({
        reviewId: this.appendData.reviewId,
        content: this.appendData.content,
        images: this.appendData.images.join(',')
      }).then(res => {
        this.appendSubmitLoading = false
        if (res.statusCode === '200') {
          this.$message.success('追评成功')
          this.showAppendDialog = false
          if (this.appendData.itemRef) {
            this.appendData.itemRef.hasAppended = true
          }
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => { this.appendSubmitLoading = false })
    },
    handleUploadSuccess(res, index) {
      if (res.statusCode === '200') {
        this.reviewItems[index].images.push(res.data)
      } else {
        this.$message.error(res.message)
      }
    },
    handleRemove(file, index) {
      const url = file.response ? file.response.data : file.url
      this.reviewItems[index].images = this.reviewItems[index].images.filter(img => img !== url)
    },
    submitSingleReview(item) {
      if (!item.content.trim()) {
        this.$message.warning('请输入评价内容')
        return
      }
      item.loading = true
      const data = {
        orderItemId: item.id,
        rating: item.rating,
        content: item.content,
        images: item.images.join(',')
      }
      submitReview(data).then(res => {
        item.loading = false
        if (res.statusCode === '200') {
          this.$message.success('评价成功')
          item.submitted = true
        } else {
          if (res.message.includes('已评价')) {
            item.submitted = true
          }
          this.$message.error(res.message)
        }
      }).catch(() => { item.loading = false })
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
  margin-bottom: 12px;
  font-size: 14px;
}
.meta-label {
  width: 70px;
  color: #999;
}
.meta-value {
  color: #333;
}

/* 评价弹窗样式 */
.review-list {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 10px;
}
.review-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background: #fafafa;
}
.review-goods-info {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #e4e7ed;
}
.review-goods-img {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  margin-right: 12px;
  object-fit: contain;
  background: #fff;
  border: 1px solid #eee;
}
.review-goods-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}
.review-form .review-row {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}
.review-label {
  font-size: 14px;
  color: #606266;
  margin-right: 8px;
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
  margin-bottom: 12px;
  font-size: 14px;
}
.meta-label {
  width: 70px;
  color: #999;
}
.meta-value {
  color: #333;
}

/* 评价弹窗样式 */
.review-list {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 10px;
}
.review-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background: #fafafa;
}
.review-goods-info {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #e4e7ed;
}
.review-goods-img {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  margin-right: 12px;
  object-fit: contain;
  background: #fff;
  border: 1px solid #eee;
}
.review-goods-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}
.review-form .review-row {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}
.review-label {
  font-size: 14px;
  color: #606266;
  margin-right: 8px;
}
.review-submitted {
  text-align: center;
  padding: 20px 0;
}
.cancel-reason {
  color: #E6A23C;
}
</style>