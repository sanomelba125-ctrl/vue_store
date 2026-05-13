<template>
  <div class="nav-bar">
    <div class="header-content">
      <div class="left-section">
        <span class="logo" @click="$router.push('/home')">电子商城</span>
      </div>

      <div class="right-section">
        <div class="nav-entry" @click="toOrder">
          <i class="el-icon-document nav-icon"></i>
          <span>我的订单</span>
        </div>

        <div class="cart-entry" @click="toCart">
          <i class="el-icon-shopping-cart-2 cart-icon"></i>
          <span class="cart-text">购物车</span>
          <span class="cart-count" v-if="cartCount > 0">{{ cartCount }}</span>
        </div>

        <div class="user-info">
          <el-dropdown
            v-if="user && user.id"
            trigger="click"
            @command="handleCommand"
          >
            <span class="el-dropdown-link">
              <i class="el-icon-user-solid user-avatar-icon"></i>
              {{ user.nickname || user.username }}
              <i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="center" icon="el-icon-user">账号管理</el-dropdown-item>
              <el-dropdown-item command="order" icon="el-icon-document">我的订单</el-dropdown-item>
              <el-dropdown-item command="logout" icon="el-icon-switch-button" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <span v-else @click="$router.push('/')" class="login-link">请登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import { logout } from '@/api/modules/user'

export default {
  name: 'NavBar',
  computed: {
    ...mapState(['user']),       
    ...mapGetters(['cartCount']) 
  },
  mounted() {
    // 组件加载时刷新一次用户信息
    if (this.user && this.user.id) {
      this.$store.dispatch('fetchUserInfo')
    }
  },
  methods: {
    toCart() {
      this.$router.push('/cart')
    },
    toOrder() {
    this.$router.push('/user/order')
  },
    handleCommand(command) {
      if (command === 'logout') {
        this.handleLogout()
      } else if (command === 'center') {
        this.$router.push('/user/info')
      } else if (command === 'order') {
        this.$router.push('/user/order')
      }
    },
    handleLogout() {
      this.$confirm('确定要退出登录吗?', '提示', { type: 'warning' }).then(() => {
        logout().finally(() => {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          this.$store.commit('SET_USER', {}) // 清空 Vuex
          this.$message.success('已退出登录')
          this.$router.replace('/')
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.nav-bar { 
    background-color: #333; 
    color: #fff; 
    height: 60px; 
    line-height: 60px; 
    margin-bottom: 20px; 
    box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
}
.header-content { 
    width: 1200px; 
    margin: 0 auto; 
    display: flex; 
    justify-content: space-between; 
    align-items: center;
 }
.logo { font-size: 24px; 
    font-weight: bold; 
    color: #ff5000; 
    cursor: pointer; 
}
.right-section { display: flex; 
    align-items: center; 
}
/*导航栏购物车样式*/ 
.cart-entry { margin-right: 30px; 
    cursor: pointer; 
    display: flex; 
    align-items: center; 
    position: relative; 
    color: #fff; 
}
.cart-entry:hover { 
    color: #ff5000; 
}
.cart-icon { font-size: 20px; 
    margin-right: 4px; 
    color: #ff5000; 
}
.cart-count { margin-left: 5px; 
    color: #ff5000; 
    font-weight: bold; 
    font-size: 16px; 
}
/*复用购物车样式 */
.nav-entry {
    margin-right: 30px;
    cursor: pointer;
    display: flex;
    align-items: center;
    color: #fff;
}
.nav-entry:hover {
    color: #ff5000;
}
.nav-icon {
    font-size: 20px; 
    margin-right: 4px;
    color: #ff5000;
}
.el-dropdown-link {
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 4px;
  transition: background 0.2s;
}
.el-dropdown-link:hover {
  background: rgba(255, 255, 255, 0.12);
}
.user-avatar-icon {
  font-size: 16px;
  color: #ff5000;
}
.login-link { cursor: pointer; color: #ff5000; }
</style>