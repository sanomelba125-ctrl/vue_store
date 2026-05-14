<template>
  <div class="confirm-page">
    <div class="w">
      <div class="page-header">
        <el-button icon="el-icon-arrow-left" size="small" @click="$router.go(-1)">返回</el-button>
        确认订单信息
      </div>

      <div class="confirm-container">
        <div class="left-section">
          
          <div class="section-box">
            <div class="section-title">
              确认收货地址
              <span class="manage-addr" @click="$router.push('/user/address')">管理地址</span>
            </div>
            
            <div class="addr-list">
              <div 
                v-for="item in addressList" 
                :key="item.id"
                class="addr-item"
                :class="{ 'active': selectedAddrId === item.id }"
                @click="selectedAddrId = item.id">
                
                <div class="addr-hd">
                  <span class="province">{{ item.detail }}</span> <span class="default-tag" v-if="item.isDefault === 1">默认</span>
                </div>
                <div class="addr-bd">
                  <span class="name">{{ item.receiverName }}</span>
                  <span class="mobile">{{ item.receiverMobile }}</span>
                </div>
                <div class="addr-ft" v-if="selectedAddrId === item.id">
                  <i class="el-icon-check"></i>
                </div>
              </div>
              <el-empty v-if="addressList.length === 0" description="暂无收货地址，请先添加"></el-empty>
            </div>
          </div>

          <div class="section-box">
            <div class="section-title">确认订单信息</div>
            <el-table :data="checkoutItems" class="goods-table" :show-header="true">
              <el-table-column label="店铺宝贝" width="400">
                <template slot-scope="scope">
                  <div class="goods-info">
                    <img :src="scope.row.pic || scope.row.goodsPic" class="goods-img"/>
                    <span class="goods-name">{{ scope.row.name || scope.row.goodsName }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="单价" align="center">
                <template slot-scope="scope">¥ {{ scope.row.price || scope.row.goodsPrice }}</template>
              </el-table-column>
              <el-table-column label="数量" align="center" prop="number"></el-table-column>
              <el-table-column label="小计" align="center" class-name="subtotal">
                <template slot-scope="scope">
                   ¥ {{ ((scope.row.price || scope.row.goodsPrice) * scope.row.number).toFixed(2) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <div class="right-section">
           <div class="summary-box">
             <div class="price-row">
               <span>实付款：</span>
               <span class="final-price">
                 <small>¥</small> {{ totalAmount }}
               </span>
             </div>
             
             <div class="addr-confirm-box" v-if="currentAddr">
               <div class="row">
                  <b>寄送至：</b> {{ currentAddr.detail }}
               </div>
               <div class="row">
                  <b>收货人：</b> {{ currentAddr.receiverName }} {{ currentAddr.receiverMobile }}
               </div>
             </div>

             <el-button 
                type="danger" 
                class="submit-btn" 
                :loading="loading"
                @click="handleSubmit">
                去支付
             </el-button>
           </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { createOrder } from '@/api/modules/order'

export default {
  name: 'OrderConfirm',
  data() {
    return {
      loading: false,
      selectedAddrId: '',
      checkoutItems: [], // 待结算商品列表
      source: '', // 'cart' or 'direct'
      checkoutData: {} 
    }
  },
  computed: {
    ...mapState(['addressList']),
    // 当前选中的地址对象
    currentAddr() {
      return this.addressList.find(item => item.id === this.selectedAddrId) || null
    },
    // 计算总价
    totalAmount() {
      return this.checkoutItems.reduce((sum, item) => {
        const price = item.price || item.goodsPrice || 0;
        return sum + price * item.number;
      }, 0).toFixed(2);
    }
  },
  created() {
    this.initData();
  },
  methods: {
    initData() {
      // 加载地址
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        this.$store.dispatch('fetchAddressList', user.id).then(() => {
           // 默认选中默认地址，如果没有默认则选中第一个
           const defaultAddr = this.$store.getters.defaultAddress;
           if (defaultAddr && defaultAddr.id) {
             this.selectedAddrId = defaultAddr.id;
           } else if (this.addressList.length > 0) {
             this.selectedAddrId = this.addressList[0].id;
           }
        });
      }

      // 获取待结算商品 
      const dataStr = sessionStorage.getItem('checkout_data');
      if (dataStr) {
        this.checkoutData = JSON.parse(dataStr);
        this.checkoutItems = this.checkoutData.items || [];
        this.source = this.checkoutData.source;
      } else {
        this.$message.error('参数异常，请重新下单');
        this.$router.go(-1);
      }
    },

    handleSubmit() {
      if (!this.selectedAddrId) {
        this.$message.warning('请选择收货地址');
        return;
      }

      this.loading = true;
      
      // 构造后端需要的 DTO
      const params = {
        addressId: this.selectedAddrId
      };

      if (this.source === 'cart') {
        // 购物车结算：传 cartIds
        params.cartIds = this.checkoutItems.map(item => item.id); // 这里的 id 是购物车记录 ID
      } else {
        // 直接购买：传 goodsId 和 number
        // 假设直接购买时 items 里只有一个商品
        const item = this.checkoutItems[0];
        params.goodsId = item.id; // 这里的 id 是商品 ID
        params.number = item.number;
      }

      createOrder(params).then(res => {
        this.loading = false;
        if (res.statusCode === '200') {
          // 清除临时数据
          sessionStorage.removeItem('checkout_data');
          // 跳转到订单详情页，让用户直接支付
          const orderId = res.data;
          if (orderId) {
            this.$router.replace({ name: 'orderDetail', params: { id: orderId } });
          } else {
            this.$router.replace('/user/order');
          }
        } else {
          this.$message.error(res.message);
        }
      }).catch(() => {
        this.loading = false;
      });
    }
  }
}
</script>

<style scoped>
.confirm-page { background-color: #f5f5f5; min-height: 100vh; padding-bottom: 50px; }
.w { width: 1200px; margin: 0 auto; padding-top: 20px; }
.page-header { font-size: 18px; font-weight: bold; margin-bottom: 20px; color: #333; display: flex; align-items: center; gap: 12px; }

.confirm-container { display: flex; justify-content: space-between; align-items: flex-start; }

/* 左侧布局 */
.left-section { width: 850px; }
.section-box { background: #fff; padding: 20px; border-radius: 4px; margin-bottom: 20px; }
.section-title { font-weight: bold; font-size: 14px; margin-bottom: 15px; display: flex; justify-content: space-between; }
.manage-addr { font-weight: normal; color: #409EFF; cursor: pointer; }

/* 地址列表网格 */
.addr-list { display: flex; flex-wrap: wrap; gap: 15px; }
.addr-item {
  width: 240px; height: 120px;
  border: 1px solid #e0e0e0; cursor: pointer;
  padding: 15px; box-sizing: border-box;
  position: relative; transition: all 0.2s;
  background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyJpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuMy1jMDExIDY2LjE0NTY2MSwgMjAxMi8wMi8wNi0xNDo1NjoyNyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENTNiAoV2luZG93cykiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6MTNBQjU4MEIzMEQzMTFFMjhCOEFCRDU1RjFGMjVGRDgiIHhtcE1NOkRvY3VtZW50SUQ9InhtcC5kaWQ6MTNBQjU4MEMzMEQzMTFFMjhCOEFCRDU1RjFGMjVGRDgiPi <xmpMM:DerivedFrom stRef:instanceID="xmp.iid:13AB580930D311E28B8ABD55F1F25FD8" stRef:documentID="xmp.did:13AB580A30D311E28B8ABD55F1F25FD8"/> </rdf:Description> </rdf:RDF> </x:xmpmeta> <?xpacket end="r"?>'); /* 模拟淘宝条纹背景 */
}
.addr-item.active { border-color: #ff5000; border-width: 2px; }
.addr-hd { border-bottom: 1px solid #f0f0f0; padding-bottom: 5px; margin-bottom: 5px; display: flex; align-items: center;}
.province { max-width: 140px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 12px; }
.default-tag { background: #ccc; color: #fff; font-size: 12px; padding: 0 2px; margin-left: 5px; }
.addr-item.active .default-tag { background: #ff5000; }
.addr-bd { font-size: 12px; color: #666; }
.addr-ft { position: absolute; bottom: 0; right: 0; width: 0; height: 0; border-bottom: 20px solid #ff5000; border-left: 20px solid transparent; }
.addr-ft i { position: absolute; right: 0px; bottom: -20px; color: #fff; font-size: 12px; transform: scale(0.8); }

/* 商品信息 */
.goods-info { display: flex; align-items: center; }
.goods-img { width: 50px; height: 50px; margin-right: 10px; border: 1px solid #eee; }
.goods-name { font-size: 12px; color: #333; line-height: 1.4; }
.subtotal { color: #ff5000; font-weight: bold; }
.order-memo { margin-top: 20px; display: flex; align-items: center; background: #f9f9f9; padding: 10px; }

/* 右侧悬浮 */
.right-section { width: 330px; position: sticky; top: 20px; }
.summary-box { background: #fff; padding: 20px; border: 1px solid #ff5000; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.price-row { display: flex; justify-content: flex-end; align-items: baseline; margin-bottom: 15px; }
.final-price { color: #ff5000; font-size: 26px; font-weight: bold; margin-left: 10px; }
.final-price small { font-size: 14px; }
.addr-confirm-box { border-top: 1px solid #eee; padding-top: 15px; margin-bottom: 20px; text-align: right; color: #666; font-size: 12px; line-height: 1.8; }
.submit-btn { width: 100%; height: 44px; font-size: 16px; font-weight: bold; background: #ff5000; border: none; }
.submit-btn:hover { background: #ff6c2c; }
</style>