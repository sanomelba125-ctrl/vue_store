<template>
  <div class="cart-list">
    <el-empty v-if="!shopGroups || shopGroups.length === 0" description="购物车空空如也"></el-empty>

    <div v-for="group in shopGroups" :key="group.shopId" class="shop-group">
      <el-card shadow="never" class="shop-card">
        <div slot="header" class="shop-header">
          <el-checkbox 
            v-model="group.checked" 
            :indeterminate="group.indeterminate"
            @change="handleShopCheckAll(group)">
          </el-checkbox>
          <span class="shop-name" @click="toShopDetail(group.shopId)">
             {{ group.shopName }}
          </span>
        </div>

        <div v-for="item in group.items" :key="item.id" class="cart-item">
          
          <div class="col-check">
            <el-checkbox v-model="item.checked" @change="handleItemCheck(group)"></el-checkbox>
          </div>
          
          <div class="col-img" @click="toDetail(item.goodsId)">
             <el-image :src="item.goodsPic" fit="cover" class="goods-img"></el-image>
          </div>

          <div class="col-name" @click="toDetail(item.goodsId)">
            {{ item.goodsName }}
          </div>

          <div class="col-price">
            ¥ {{ item.goodsPrice }}
          </div>

          <div class="col-num">
            <el-input-number 
              v-model="item.number" 
              :min="1" 
              :max="item.goodsInventory" 
              size="small"
              @change="(val) => handleNumberChange(item.id, val)">
            </el-input-number>
          </div>

          <div class="col-action">
            <el-button 
              type="danger" 
              size="mini" 
              @click="$emit('delete', item.id)">
              删除
            </el-button>
          </div>

        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CartList',
  props: {
    list: Array // 原始数据
  },
  data() {
    return {
      shopGroups: [] // 分组后的数据
    }
  },
  watch: {
    list: {
      handler(val) {
        this.groupData(val)
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    // 跳转详情
    toDetail(goodsId) {
        this.$router.push('/goods/' + goodsId);
    },
    //跳转店铺详情
    toShopDetail(shopId) {
      if (!shopId) return; 
      this.$router.push(`/shop/${shopId}`);
    },
    // 将数组转换为店铺分组结构
    groupData(list) {
      if (!list || list.length === 0) {
          this.shopGroups = [];
          return;
      }
      const map = {};
      list.forEach(item => {
        // 检验是否有 checked 属性
        if (typeof item.checked === 'undefined') {
            this.$set(item, 'checked', false);
        }

        const sid = item.shopId;
        if (!map[sid]) {
          map[sid] = {
            shopId: sid,
            shopName: item.shopName,
            items: [],
            checked: false,
            indeterminate: false
          };
        }
        map[sid].items.push(item);
      });

      // 获取初步分组数组
      const groups = Object.values(map);

      // 遍历每个店铺，根据旗下商品的勾选状态，反推店铺的选中状态
      groups.forEach(group => {
          const totalCount = group.items.length;
          const checkedCount = group.items.filter(i => i.checked).length;
          group.checked = checkedCount === totalCount && totalCount > 0;
          group.indeterminate = checkedCount > 0 && checkedCount < totalCount;
      });

      this.shopGroups = Object.values(map);
      this.notifySelection(); // 初始化时通知父组件
    },

    // 店铺全选
    handleShopCheckAll(group) {
      group.items.forEach(item => {
        item.checked = group.checked;
      });
      group.indeterminate = false;
      this.notifySelection();
    },

    // 单个商品勾选
    handleItemCheck(group) {
      const checkedCount = group.items.filter(i => i.checked).length;
      const totalCount = group.items.length;
      group.checked = checkedCount === totalCount && totalCount > 0;
      group.indeterminate = checkedCount > 0 && checkedCount < totalCount;
      this.notifySelection();
    },

    // 数量变更
    handleNumberChange(id, num) {
      this.$emit('update-number', { id, number: num });
    },

    // 删除
    handleDelete(id) {
      this.$emit('delete', id);
    },

    // 选中的商品变了
    notifySelection() {
      let selected = [];
      this.shopGroups.forEach(g => {
        g.items.forEach(item => {
          if (item.checked) selected.push(item);
        });
      });
      this.$emit('selection-change', selected);
    }
  }
}
</script>

<style scoped>
.shop-group { margin-bottom: 20px; }
.shop-header {
  display: flex;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}
.shop-name {
  margin-left: 10px; 
  cursor: pointer;   
  color: #333;
}
.shop-name:hover {
  color: #ff5000;    
}

.cart-item {
  display: flex;       /* 弹性布局 */
  align-items: center; /* 垂直居中 */
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}
.cart-item:last-child { border-bottom: none; }

/*复选框列 */
.col-check { width: 40px; text-align: center; }

/* 图片列 */
.col-img { 
  width: 100px; 
  margin-right: 20px; 
  cursor: pointer;
  flex-shrink: 0; /* 防止图片被压缩 */
}
.goods-img {
  width: 100px; 
  height: 100px; 
  border-radius: 4px;
}

/* 名称列 */
.col-name { 
  flex: 1; /*自动占满中间剩余空间 */
  font-size: 14px; 
  color: #333; 
  cursor: pointer; 
  line-height: 1.4;
  padding-right: 20px; /* 和右边留点空隙 */
}
.col-name:hover { color: #ff5000; }

/* 价格列 */
.col-price { 
  width: 120px; 
  text-align: center;
  color: #ff5000; 
  font-weight: bold; 
  font-size: 16px;
}

/* 数量列 */
.col-num { 
  width: 150px; 
  text-align: center;
}

/*操作列 */
.col-action { 
  width: 80px; 
  text-align: center; 
}

</style>