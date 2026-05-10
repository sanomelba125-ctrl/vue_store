<template>
  <div class="user-center-container">
    <nav-bar />

    <div class="main-box">
      <div class="menu-box">
        <el-menu
          :default-active="$route.path"
          class="el-menu-vertical"
          router>
          <el-menu-item index="/user/info">
            <i class="el-icon-user"></i>
            <span slot="title">账号信息修改</span>
          </el-menu-item>
          <el-menu-item index="/user/address">
            <i class="el-icon-location-outline"></i>
            <span slot="title">收货地址管理</span>
          </el-menu-item>
          <el-menu-item index="/user/order">
            <i class="el-icon-document"></i>
            <span slot="title">我的订单</span>
          </el-menu-item>
          <el-menu-item index="/cart">
            <i class="el-icon-shopping-cart-2"></i>
            <span slot="title">我的购物车</span>
          </el-menu-item>
        </el-menu>
      </div>

      <div class="content-box">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script>
// 引入 NavBar 组件
import NavBar from '@/components/common/NavBar'

export default {
  name: 'UserCenter',
  // 注册组件
  components: {
    NavBar
  }
}
</script>

<style scoped>
.user-center-container {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 20px; 
}


.main-box {
  width: 1200px;
  margin: 20px auto;
  display: flex;
  background: #fff;
  min-height: 600px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}
.menu-box {
  width: 200px;
  border-right: 1px solid #e6e6e6;
}
.content-box {
  flex: 1;
  padding: 30px;
}
.el-menu-vertical {
  border-right: none;
}
</style>