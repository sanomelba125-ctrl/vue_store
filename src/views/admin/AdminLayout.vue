<template>
  <div class="admin-layout">
    <div class="sidebar">
      <div class="logo">商城后台管理</div>
      <el-menu
        :default-active="$route.path"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router>
        
        <template v-if="user.type === 1">
           <el-menu-item index="/admin/info-admin">
            <i class="el-icon-s-custom"></i>
            <span slot="title">信息管理员管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/front-user">
            <i class="el-icon-user"></i>
            <span slot="title">前端用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/shop-view">
            <i class="el-icon-s-shop"></i>
            <span slot="title">店铺信息查看</span>
          </el-menu-item>
        </template>

        <template v-if="user.type === 2">
           <el-menu-item index="/admin/my-shop">
            <i class="el-icon-s-home"></i>
            <span slot="title">我的店铺管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/my-goods">
            <i class="el-icon-s-goods"></i>
            <span slot="title">我的商品管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/my-order">
            <i class="el-icon-s-order"></i>
            <span slot="title">店铺订单管理</span>
          </el-menu-item>
        </template>

      </el-menu>
    </div>

    <div class="main-container">
      <div class="header">
        <div class="breadcrumb">
          当前位置：{{ $route.meta.title || '后台' }}
        </div>
        <div class="user-action">
          <span>{{ user.nickname || user.username }}</span>
          <el-tag size="mini" style="margin-left: 5px;">{{ getRoleName(user.type) }}</el-tag>
          <el-button type="text" @click="handleLogout" style="margin-left: 15px;">退出</el-button>
        </div>
      </div>
      
      <div class="app-main">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script>
import { logout } from '@/api/modules/user'

export default {
  name: 'AdminLayout',
  data() {
    return {
      user: {}
    }
  },
  created() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      this.user = JSON.parse(userStr)
    } else {
      this.$router.push('/')
    }
  },
  methods: {
    handleLogout() {
      this.$confirm('确定退出登录吗?', '提示').then(() => {
        logout().finally(() => {
          localStorage.clear()
          this.$router.push('/')
        })
      })
    },
    getRoleName(type) {
      if (type === 1) return '超级管理员';
      if (type === 2) return '信息管理员';
      return '普通用户';
    }
  }
}
</script>

<style scoped>
.admin-layout { 
  display: flex; 
  height: 100vh; 
}
.sidebar { 
  width: 220px; 
  background-color: #304156; 
  color: #fff; 
  flex-shrink: 0; 
}
.logo { 
  height: 60px; 
  line-height: 60px; 
  text-align: center; 
  font-size: 20px; 
  font-weight: bold; 
  background: #2b2f3a; 
}
.el-menu { 
  border-right: none; 
}
.main-container { 
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  background: #f0f2f5; 
}
.header { 
  height: 60px; 
  background: #fff; 
  border-bottom: 1px solid #d8dce5; 
  display: flex; align-items: center; 
  justify-content: space-between; 
  padding: 0 20px; 
}
.app-main { 
  flex: 1; 
  padding: 20px; 
  overflow-y: auto; 
  }
</style>