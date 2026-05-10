<template>
  <div class="goods-detail-page">
    <nav-bar />

    <div class="w">
      <div class="shop-bar">
        <span @click="$router.push('/home')" class="link">首页</span>
        <span class="divider">/</span>

        <span class="link" v-if="shopInfo" @click="toShopDetail">
          <i class="el-icon-s-shop"></i> {{ shopInfo.shopname }}
        </span>

        <span class="link" v-else>店铺加载中...</span>
        <span class="divider">/</span>
        <span class="current">{{ goods.name }}</span>
      </div>

      <div class="product-intro" v-loading="loading">

        <div class="preview-wrap">
          <div class="img-box">
             <el-image 
               :src="goods.pic" 
               fit="contain" 
               class="main-img"
               :preview-src-list="[goods.pic]">
             </el-image>
          </div>
        </div>

        <div class="item-info-wrap">
          <h1 class="sku-name">{{ goods.name }}</h1>
          
          <div class="summary">
            <div class="summary-price-wrap">
              <span class="dt">价格</span>
              <span class="dd price"><em>¥</em>{{ goods.price }}</span>
            </div>
            <div class="summary-item">
              <span class="dt">库存</span>
              <span class="dd">{{ goods.inventory }} 件</span>
            </div>
          </div>

          <div class="summary-desc">
            <span class="dt">描述</span>
            <div class="dd desc-text">{{ goods.description || '暂无描述' }}</div>
          </div>

          <div class="choose-btns">
            
            <div class="choose-amount">
              <el-input-number 
                v-model="buyCount" 
                :min="1" 
                :max="goods.inventory" 
                size="medium">
              </el-input-number>
            </div>
            
            <div class="btns">
              <el-button 
                type="warning" 
                size="medium" 
                class="btn-add-cart" 
                @click="handleAddToCart">
                加入购物车
              </el-button>
              <el-button 
                type="danger" 
                size="medium" 
                class="btn-buy" 
                @click="handleBuyNow">
                立即购买
              </el-button>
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
        inventory: 0
      }
    }
  },
  mounted() {
    // 从路由参数获取 ID
    this.goodsId = this.$route.params.id;
    this.init();
  },
  methods: {
    init() {
      this.loading = true;
      getGoodsDetail(this.goodsId).then(res => {
        this.loading = false;
        if(res.statusCode === '200') {
          this.goods = res.data;

          //获取到商品后，根据 shopId 去查店铺名称
          if (this.goods.shopId) {
             getShopDetail(this.goods.shopId).then(shopRes => {
               if(shopRes.statusCode === '200') {
                 this.shopInfo = shopRes.data;
               }
             })
          }

        } else {
          this.$message.error(res.message);
        }
      }).catch(() => { this.loading = false });
    },
    //跳转店铺详情方法
    toShopDetail() {
      if (this.goods.shopId) {
        this.$router.push(`/shop/${this.goods.shopId}`);
      }
    },
    // 加入购物车
    handleAddToCart() {
      const params = {
        goodsId: this.goods.id,
        number: this.buyCount
      };
      addCart(params).then(res => {
        if(res.statusCode === '200') {
          this.$message.success('成功加入购物车');
          this.$store.dispatch('fetchUserInfo');
          
        }
      });
    },
    // 立即购买 
    handleBuyNow() {
      // 构造临时数据
      const data = {
          source: 'direct',
          items: [{
              id: this.goods.id,
              name: this.goods.name,
              pic: this.goods.pic,
              price: this.goods.price,
              number: this.buyCount
          }]
      };
      sessionStorage.setItem('checkout_data', JSON.stringify(data));
      this.$router.push('/order/confirm');
    }
  }
}
</script>

<style scoped>
.goods-detail-page {
  background-color: #fff;
  padding-bottom: 50px;
  min-height: 100vh;
}
.w {
  width: 1200px;
  margin: 0 auto;
}
.breadcrumb {
  margin-bottom: 20px;
  font-size: 14px;
  padding-top: 20px; /* 补一点间距 */
}
.product-intro {
  display: flex;
}

/* 左侧图片 */
.preview-wrap {
  width: 400px;
  margin-right: 40px;
}
.img-box {
  border: 1px solid #eee;
  padding: 10px;
  width: 400px;
  height: 400px;
}
.main-img {
  width: 100%;
  height: 100%;
}

/* 右侧信息 */
.item-info-wrap {
  flex: 1;
}
.sku-name {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin-bottom: 15px;
}

.summary {
  background: #f3f3f3;
  padding: 15px;
  margin-bottom: 20px;
}
.summary-price-wrap {
  margin-bottom: 10px;
}
.dt {
  display: inline-block;
  width: 60px;
  color: #999;
  font-size: 14px;
}
.price {
  color: #e4393c;
  font-size: 24px;
  font-weight: 700;
}
.price em {
  font-style: normal;
  font-size: 16px;
  margin-right: 3px;
}

.desc-text {
  display: inline-block;
  width: 600px;
  vertical-align: top;
  line-height: 1.6;
  color: #666;
}

/* 按钮区域 */
.choose-btns {
  margin-top: 30px;
  display: flex;
  align-items: center;
}
.choose-amount {
  margin-right: 20px;
}
.btns .el-button {
  height: 40px;
  font-size: 16px;
  font-weight: 700;
}
.btn-add-cart {
  background-color: #df3033;
  border-color: #df3033;
  color: #fff;
}
.btn-buy {
  background-color: #e1251b;
}
.shop-bar {
  padding: 20px 0;
  font-size: 14px;
  color: #666;
}
.shop-bar .link {
  cursor: pointer;
  transition: color 0.2s;
}
.shop-bar .link:hover {
  color: #ff9900;
  text-decoration: underline;
}
.shop-bar .divider {
  margin: 0 10px;
  color: #ccc;
}
.shop-bar .current {
  color: #333;
}
</style>