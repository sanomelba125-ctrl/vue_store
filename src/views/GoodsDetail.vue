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
          <div class="tab-header active">商品详情</div>
        </div>
        <div class="detail-body">
          <div v-if="goods.description" class="desc-content">
            {{ goods.description }}
          </div>
          <el-empty v-else description="商家暂未填写商品详情" :image-size="80"></el-empty>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getGoodsDetail } from '@/api/modules/goods'
import { addCart } from '@/api/modules/cart'
import { getShopDetail } from '@/api/modules/shop'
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
      }
    }
  },
  mounted() {
    this.goodsId = this.$route.params.id
    this.init()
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
</style>
