<template>
  <div class="goods-detail-page">
    <nav-bar />

    <div class="w">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <span class="link" @click="$router.push('/home')">首页</span>
        <i class="el-icon-arrow-right sep"></i>
        <span class="link" v-if="shopInfo" @click="toShopDetail">
          <i class="el-icon-s-shop"></i> {{ shopInfo.shopname }}
        </span>
        <span class="link-placeholder" v-else>店铺加载中...</span>
        <i class="el-icon-arrow-right sep"></i>
        <span class="current">{{ goods.name }}</span>
      </div>

      <!-- 主体区域 -->
      <div class="product-main" v-loading="loading">
        <!-- 左侧：商品图片 -->
        <div class="product-gallery">
          <div class="main-img-box">
            <el-image
              :src="goods.pic"
              fit="contain"
              class="main-img"
              :preview-src-list="[goods.pic]">
              <div slot="error" class="img-error">
                <i class="el-icon-picture-outline"></i>
                <p>暂无图片</p>
              </div>
            </el-image>
          </div>
          <!-- 图片提示 -->
          <div class="img-tip">
            <i class="el-icon-zoom-in"></i> 点击图片可放大查看
          </div>
        </div>

        <!-- 右侧：商品信息 -->
        <div class="product-info">
          <!-- 商品名称 -->
          <h1 class="goods-name">{{ goods.name }}</h1>

          <!-- 价格区 -->
          <div class="price-panel">
            <div class="price-row">
              <span class="price-label">价格</span>
              <div class="price-value">
                <em class="price-symbol">¥</em>
                <span class="price-number">{{ formatPrice(goods.price) }}</span>
              </div>
            </div>
          </div>

          <!-- 商品属性 -->
          <div class="attrs-panel">
            <div class="attr-row">
              <span class="attr-label">库存</span>
              <span class="attr-value">
                <span :class="goods.inventory > 0 ? 'stock-ok' : 'stock-empty'">
                  {{ goods.inventory > 0 ? goods.inventory + ' 件' : '已售罄' }}
                </span>
              </span>
            </div>
            <div class="attr-row" v-if="goods.createTime">
              <span class="attr-label">上架时间</span>
              <span class="attr-value">{{ goods.createTime }}</span>
            </div>
            <div class="attr-row" v-if="shopInfo">
              <span class="attr-label">所属店铺</span>
              <span class="attr-value shop-link" @click="toShopDetail">
                <i class="el-icon-s-shop"></i> {{ shopInfo.shopname }}
              </span>
            </div>
          </div>

          <!-- 数量选择 -->
          <div class="quantity-panel">
            <span class="attr-label">数量</span>
            <el-input-number
              v-model="buyCount"
              :min="1"
              :max="goods.inventory || 1"
              :disabled="goods.inventory === 0"
              size="medium"
              class="qty-input">
            </el-input-number>
            <span class="qty-tip">（库存 {{ goods.inventory }} 件）</span>
          </div>

          <!-- 操作按钮 -->
          <div class="action-panel">
            <el-button
              class="btn-cart"
              size="medium"
              :disabled="goods.inventory === 0"
              @click="handleAddToCart">
              <i class="el-icon-shopping-cart-2"></i> 加入购物车
            </el-button>
            <el-button
              class="btn-buy"
              type="danger"
              size="medium"
              :disabled="goods.inventory === 0"
              @click="handleBuyNow">
              立即购买
            </el-button>
          </div>

          <!-- 服务承诺 -->
          <div class="service-panel">
            <span class="service-item"><i class="el-icon-check"></i> 正品保障</span>
            <span class="service-item"><i class="el-icon-check"></i> 极速发货</span>
            <span class="service-item"><i class="el-icon-check"></i> 售后无忧</span>
          </div>
        </div>
      </div>

      <!-- 底部：商品详情描述 -->
      <div class="detail-section">
        <div class="detail-tabs">
          <div class="tab-header" :class="{active: activeTab === 'desc'}" @click="activeTab = 'desc'">商品详情</div>
          <div class="tab-header" :class="{active: activeTab === 'review'}" @click="switchTab('review')">商品评价 <span v-if="reviewStats.totalCount">({{reviewStats.totalCount}})</span></div>
        </div>
        <div class="detail-body">
          <div v-show="activeTab === 'desc'">
            <div v-if="goods.description" class="desc-content">
              {{ goods.description }}
            </div>
            <el-empty v-else description="商家暂未填写商品详情" :image-size="80"></el-empty>
          </div>
          
          <div v-show="activeTab === 'review'">
            <!-- 评价聚合数据 -->
            <div class="review-stats-box" v-if="reviewStats.totalCount > 0">
              <div class="score-left">
                <div class="score-num">{{ Number(reviewStats.avgRating).toFixed(1) }}</div>
                <div class="score-text">综合评分</div>
              </div>
              <div class="score-right">
                <el-rate :value="Number(reviewStats.avgRating)" disabled show-score text-color="#ff9900" :colors="['#99A9BF', '#F7BA2A', '#FF9900']"></el-rate>
              </div>
            </div>
            
            <!-- 评价列表过滤 -->
            <div class="review-filter-box" v-if="reviewStats.totalCount > 0">
              <el-radio-group v-model="hasImages" @change="loadReviews" size="small">
                <el-radio-button :label="false">全部评价</el-radio-button>
                <el-radio-button :label="true">只看有图</el-radio-button>
              </el-radio-group>
            </div>
            
            <!-- 评价列表 -->
            <div class="review-list-box" v-loading="reviewLoading">
              <template v-if="reviews.length > 0">
                <div class="review-item-row" v-for="rv in reviews" :key="rv.id">
                  <div class="rv-user">
                    <el-avatar icon="el-icon-user-solid" size="medium"></el-avatar>
                    <span class="rv-nickname">{{ formatNickname(rv.nickname) }}</span>
                  </div>
                  <div class="rv-main">
                    <el-rate :value="rv.rating" disabled :colors="['#99A9BF', '#F7BA2A', '#FF9900']" class="rv-rate"></el-rate>
                    <div class="rv-content">{{ rv.content }}</div>
                    <div class="rv-images" v-if="rv.images">
                      <el-image 
                        v-for="(img, idx) in rv.images.split(',')" 
                        :key="idx" 
                        :src="getImageUrl(img)" 
                        :preview-src-list="rv.images.split(',').map(i => getImageUrl(i))"
                        class="rv-img">
                      </el-image>
                    </div>
                    <div class="rv-time">{{ rv.createTime }}</div>
                    
                    <!-- 追加评价 -->
                    <div class="rv-append-box" v-if="rv.appendContent">
                      <div class="append-title">[买家追加评价] <span class="append-time">{{ rv.appendTime }}</span></div>
                      <div class="rv-content">{{ rv.appendContent }}</div>
                      <div class="rv-images" v-if="rv.appendImages">
                        <el-image 
                          v-for="(img, idx) in rv.appendImages.split(',')" 
                          :key="'app_'+idx" 
                          :src="getImageUrl(img)" 
                          :preview-src-list="rv.appendImages.split(',').map(i => getImageUrl(i))"
                          class="rv-img">
                        </el-image>
                      </div>
                    </div>
                    
                    <!-- 商家回复 -->
                    <div class="rv-merchant-box" v-if="rv.merchantReply">
                      <div class="merchant-title">[商家回复] <span class="merchant-time">{{ rv.merchantReplyTime }}</span></div>
                      <div class="merchant-content">{{ rv.merchantReply }}</div>
                    </div>
                    
                    <!-- 交互栏 -->
                    <div class="rv-actions">
                      <span class="action-btn" :class="{active: rv.userInteraction === 1}" @click="handleInteract(rv, 1)">
                        <i class="el-icon-caret-top"></i> 有用 {{rv.likeCount || 0}}
                      </span>
                      <span class="action-btn" :class="{active: rv.userInteraction === 2}" @click="handleInteract(rv, 2)">
                        <i class="el-icon-caret-bottom"></i> 没用 {{rv.dislikeCount || 0}}
                      </span>
                      <span class="action-btn" @click="toggleComment(rv)">
                        <i class="el-icon-chat-dot-round"></i> 评论 {{rv.commentCount || 0}}
                      </span>
                    </div>

                    <!-- 评论展开区 -->
                    <div class="rv-comments-wrapper" v-if="rv.showComment">
                      <div class="comment-input-row">
                        <el-input 
                          size="small" 
                          v-model="rv.newComment" 
                          :placeholder="rv.replyTarget ? '回复 @' + rv.replyTarget.nickname + ' :' : '写下你的评论...'"
                          style="flex:1; margin-right: 10px;">
                        </el-input>
                        <el-button size="small" type="text" v-if="rv.replyTarget" @click="rv.replyTarget = null; rv.newComment = ''">取消回复</el-button>
                        <el-button size="small" type="primary" @click="submitComment(rv)" :loading="rv.commentLoading">发表</el-button>
                      </div>
                      <div class="comment-list" v-loading="rv.commentsLoading">
                        <div class="comment-item" v-for="c in rv.comments" :key="c.id" @click="handleReply(rv, c)">
                          <span class="c-user">{{ formatNickname(c.nickname) }}</span>
                          <template v-if="c.targetUserId">
                            <span class="c-reply"> 回复 </span>
                            <span class="c-user">@{{ formatNickname(c.targetNickname) }}</span>
                          </template>
                          <span class="c-colon">: </span>
                          <span class="c-text">{{ c.content }}</span>
                          <span class="c-time">{{ c.createTime }}</span>
                        </div>
                        <div class="c-empty" v-if="rv.comments && rv.comments.length === 0">暂无评论，快来抢沙发~</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :total="reviewTotal"
                  :page-size="10"
                  :current-page.sync="reviewPage"
                  @current-change="loadReviews"
                  style="text-align: right; margin-top: 20px;">
                </el-pagination>
              </template>
              <el-empty v-else description="暂无评价" :image-size="80"></el-empty>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getGoodsDetail } from '@/api/modules/goods'
import { addCart } from '@/api/modules/cart'
import { getShopDetail } from '@/api/modules/shop'
import { getReviewList, getReviewStats, interactReview, submitComment, getCommentList } from '@/api/modules/review'
import NavBar from '@/components/common/NavBar'

export default {
  name: 'GoodsDetail',
  components: { NavBar },
  data() {
    return {
      goodsId: '',
      loading: false,
      buyCount: 1,
      shopInfo: null,
      goods: {
        pic: '',
        name: '',
        price: 0,
        description: '',
        inventory: 0,
        createTime: ''
      },
      activeTab: 'desc',
      reviewStats: { avgRating: 0, totalCount: 0 },
      reviews: [],
      reviewPage: 1,
      reviewTotal: 0,
      reviewLoading: false,
      hasImages: false
    }
  },
  mounted() {
    this.goodsId = this.$route.params.id
    this.init()
    this.loadReviewStats()
  },
  methods: {
    init() {
      this.loading = true
      getGoodsDetail(this.goodsId).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.goods = res.data
          if (this.goods.shopId) {
            getShopDetail(this.goods.shopId).then(shopRes => {
              if (shopRes.statusCode === '200') {
                this.shopInfo = shopRes.data
              }
            })
          }
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => { this.loading = false })
    },
    toShopDetail() {
      if (this.goods.shopId) {
        this.$router.push(`/shop/${this.goods.shopId}`)
      }
    },
    handleAddToCart() {
      addCart({ goodsId: this.goods.id, number: this.buyCount }).then(res => {
        if (res.statusCode === '200') {
          this.$message.success('已加入购物车')
          this.$store.dispatch('fetchUserInfo')
        }
      })
    },
    handleBuyNow() {
      const data = {
        source: 'direct',
        items: [{
          id: this.goods.id,
          name: this.goods.name,
          pic: this.goods.pic,
          price: this.goods.price,
          number: this.buyCount
        }]
      }
      sessionStorage.setItem('checkout_data', JSON.stringify(data))
      this.$router.push('/order/confirm')
    },
    formatPrice(price) {
      return Number(price || 0).toFixed(2)
    },
    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return 'http://localhost:8888/store' + url
    },
    switchTab(tab) {
      this.activeTab = tab
      if (tab === 'review' && this.reviews.length === 0) {
        this.loadReviews()
      }
    },
    loadReviewStats() {
      getReviewStats(this.goodsId).then(res => {
        if (res.statusCode === '200') {
          this.reviewStats = res.data
        }
      })
    },
    loadReviews() {
      this.reviewLoading = true
      getReviewList(this.goodsId, { pageNum: this.reviewPage, pageSize: 10, hasImages: this.hasImages }).then(res => {
        this.reviewLoading = false
        if (res.statusCode === '200') {
          // 初始化前端本地状态字段
          this.reviews = (res.data.list || []).map(r => ({
            ...r,
            userInteraction: 0, // 0=无, 1=赞, 2=踩 (简易实现)
            showComment: false,
            comments: [],
            newComment: '',
            replyTarget: null,
            commentLoading: false,
            commentsLoading: false
          }))
          this.reviewTotal = res.data.total || 0
        }
      }).catch(() => { this.reviewLoading = false })
    },
    handleInteract(rv, type) {
      if (!this.$store.getters.isLoggedIn) {
        this.$message.warning('请先登录')
        return
      }
      const targetType = rv.userInteraction === type ? 0 : type
      interactReview({ reviewId: rv.id, type: targetType }).then(res => {
        if (res.statusCode === '200') {
          // 乐观更新 UI
          if (rv.userInteraction === 1) rv.likeCount--
          if (rv.userInteraction === 2) rv.dislikeCount--
          rv.userInteraction = targetType
          if (targetType === 1) rv.likeCount++
          if (targetType === 2) rv.dislikeCount++
        }
      })
    },
    toggleComment(rv) {
      rv.showComment = !rv.showComment
      if (rv.showComment && rv.comments.length === 0) {
        this.loadComments(rv)
      }
    },
    loadComments(rv) {
      rv.commentsLoading = true
      getCommentList(rv.id, { pageNum: 1, pageSize: 50 }).then(res => {
        rv.commentsLoading = false
        if (res.statusCode === '200') {
          rv.comments = res.data.list || []
        }
      }).catch(() => { rv.commentsLoading = false })
    },
    handleReply(rv, c) {
      rv.replyTarget = { id: c.userId, nickname: c.nickname }
      rv.newComment = ''
    },
    submitComment(rv) {
      if (!this.$store.getters.isLoggedIn) {
        this.$message.warning('请先登录')
        return
      }
      if (!rv.newComment.trim()) {
        this.$message.warning('请输入评论内容')
        return
      }
      rv.commentLoading = true
      submitComment({
        reviewId: rv.id,
        content: rv.newComment,
        targetUserId: rv.replyTarget ? rv.replyTarget.id : null
      }).then(res => {
        rv.commentLoading = false
        if (res.statusCode === '200') {
          this.$message.success('评论成功')
          rv.newComment = ''
          rv.replyTarget = null
          rv.commentCount++
          this.loadComments(rv)
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => { rv.commentLoading = false })
    },
    formatNickname(name) {
      if (!name) return '匿名用户'
      if (name.length <= 2) return name.charAt(0) + '**'
      return name.charAt(0) + '**' + name.charAt(name.length - 1)
    }
  }
}
</script>

<style scoped>
.goods-detail-page {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 60px;
}
.w {
  width: 1200px;
  margin: 0 auto;
}

/* 面包屑 */
.breadcrumb {
  padding: 16px 0;
  font-size: 13px;
  color: #999;
  display: flex;
  align-items: center;
}
.breadcrumb .link {
  cursor: pointer;
  color: #666;
  transition: color 0.2s;
}
.breadcrumb .link:hover {
  color: #e4393c;
}
.breadcrumb .link-placeholder {
  color: #bbb;
}
.breadcrumb .sep {
  margin: 0 8px;
  font-size: 12px;
  color: #ccc;
}
.breadcrumb .current {
  color: #333;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 主体 */
.product-main {
  display: flex;
  gap: 24px;
  background: #fff;
  border-radius: 8px;
  padding: 30px;
  margin-bottom: 20px;
}

/* 左侧图片 */
.product-gallery {
  flex-shrink: 0;
  width: 420px;
}
.main-img-box {
  width: 420px;
  height: 420px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}
.main-img {
  width: 100%;
  height: 100%;
}
.img-error {
  text-align: center;
  color: #ccc;
  font-size: 13px;
}
.img-error i {
  font-size: 60px;
  display: block;
  margin-bottom: 8px;
}
.img-tip {
  text-align: center;
  font-size: 12px;
  color: #bbb;
  margin-top: 10px;
}

/* 右侧信息 */
.product-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.goods-name {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  line-height: 1.5;
  margin: 0 0 20px 0;
}

/* 价格区 */
.price-panel {
  background: #fff9f0;
  border-radius: 6px;
  padding: 16px 20px;
  margin-bottom: 20px;
}
.price-row {
  display: flex;
  align-items: center;
}
.price-label {
  font-size: 13px;
  color: #999;
  width: 56px;
  flex-shrink: 0;
}
.price-value {
  display: flex;
  align-items: baseline;
}
.price-symbol {
  font-style: normal;
  font-size: 18px;
  color: #e4393c;
  font-weight: 600;
  margin-right: 2px;
}
.price-number {
  font-size: 36px;
  color: #e4393c;
  font-weight: 700;
  line-height: 1;
}

/* 属性区 */
.attrs-panel {
  border-top: 1px solid #f5f5f5;
  padding-top: 16px;
  margin-bottom: 20px;
}
.attr-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
}
.attr-label {
  width: 70px;
  flex-shrink: 0;
  color: #999;
  font-size: 13px;
}
.attr-value {
  color: #333;
}
.stock-ok {
  color: #52c41a;
  font-weight: 500;
}
.stock-empty {
  color: #999;
}
.shop-link {
  color: #e4393c;
  cursor: pointer;
  transition: opacity 0.2s;
}
.shop-link:hover {
  opacity: 0.75;
  text-decoration: underline;
}

/* 数量选择 */
.quantity-panel {
  display: flex;
  align-items: center;
  margin-bottom: 28px;
}
.qty-input {
  margin: 0 12px;
}
.qty-tip {
  font-size: 13px;
  color: #999;
}

/* 操作按钮 */
.action-panel {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}
.btn-cart {
  width: 180px;
  height: 46px;
  font-size: 15px;
  font-weight: 600;
  background-color: #ff9900;
  border-color: #ff9900;
  color: #fff;
  border-radius: 4px;
}
.btn-cart:hover,
.btn-cart:focus {
  background-color: #e68a00;
  border-color: #e68a00;
  color: #fff;
}
.btn-buy {
  width: 180px;
  height: 46px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 4px;
}

/* 服务承诺 */
.service-panel {
  display: flex;
  gap: 24px;
  padding-top: 20px;
  border-top: 1px solid #f5f5f5;
  margin-top: auto;
}
.service-item {
  font-size: 13px;
  color: #888;
}
.service-item i {
  color: #52c41a;
  margin-right: 4px;
}

/* 底部详情区 */
.detail-section {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}
.detail-tabs {
  border-bottom: 2px solid #f0f0f0;
  display: flex;
}
.tab-header {
  padding: 14px 30px;
  font-size: 15px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  position: relative;
}
.tab-header.active {
  color: #e4393c;
}
.tab-header.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #e4393c;
}
.detail-body {
  padding: 30px;
  min-height: 120px;
}
.desc-content {
  font-size: 14px;
  color: #555;
  line-height: 1.9;
  white-space: pre-wrap;
}

/* 评价样式 */
.review-stats-box {
  display: flex;
  align-items: center;
  padding: 24px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 24px;
}
.score-left {
  text-align: center;
  margin-right: 40px;
}
.score-num {
  font-size: 32px;
  font-weight: 700;
  color: #ff9900;
  line-height: 1;
  margin-bottom: 8px;
}
.score-text {
  font-size: 13px;
  color: #999;
}
.score-right {
  display: flex;
  align-items: center;
}
.review-item-row {
  display: flex;
  padding: 24px 0;
  border-bottom: 1px solid #f0f0f0;
}
.review-item-row:last-child {
  border-bottom: none;
}
.rv-user {
  width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 20px;
  flex-shrink: 0;
}
.rv-nickname {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
}
.rv-main {
  flex: 1;
}
.rv-rate {
  margin-bottom: 12px;
}
.rv-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
  white-space: pre-wrap;
}
.rv-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.rv-img {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  border: 1px solid #eee;
  cursor: pointer;
}
.rv-time {
  font-size: 12px;
  color: #999;
}

/* 过滤区 */
.review-filter-box {
  margin-bottom: 20px;
}

/* 追评与商家回复 */
.rv-append-box, .rv-merchant-box {
  margin-top: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 4px;
}
.append-title {
  font-size: 13px;
  color: #e4393c;
  font-weight: bold;
  margin-bottom: 8px;
}
.append-time, .merchant-time {
  font-size: 12px;
  color: #999;
  font-weight: normal;
  margin-left: 8px;
}
.merchant-title {
  font-size: 13px;
  color: #ff9900;
  font-weight: bold;
  margin-bottom: 8px;
}
.merchant-content {
  font-size: 13px;
  color: #555;
  line-height: 1.5;
}

/* 交互底栏 */
.rv-actions {
  margin-top: 12px;
  display: flex;
  gap: 20px;
}
.action-btn {
  font-size: 13px;
  color: #888;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: color 0.2s;
}
.action-btn i {
  margin-right: 4px;
  font-size: 15px;
}
.action-btn:hover {
  color: #e4393c;
}
.action-btn.active {
  color: #e4393c;
  font-weight: bold;
}

/* 评论区 */
.rv-comments-wrapper {
  margin-top: 16px;
  padding: 16px;
  background-color: #f7f8fa;
  border-radius: 6px;
}
.comment-input-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
.comment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.comment-item {
  font-size: 13px;
  line-height: 1.5;
  cursor: pointer;
}
.comment-item:hover {
  background-color: #f0f0f0;
}
.c-user {
  color: #333;
  font-weight: 600;
}
.c-reply {
  color: #999;
  margin: 0 4px;
}
.c-colon {
  margin-right: 4px;
}
.c-text {
  color: #444;
}
.c-time {
  color: #bbb;
  font-size: 12px;
  margin-left: 8px;
}
.c-empty {
  font-size: 13px;
  color: #999;
  text-align: center;
  padding: 10px 0;
}
</style>
