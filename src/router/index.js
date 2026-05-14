import Vue from 'vue'
import VueRouter from 'vue-router'
import Login from '../views/Login.vue'

Vue.use(VueRouter)

//解决重复点击报错问题
const originalPush = VueRouter.prototype.push
VueRouter.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}

const routes = [
  { path: '/', name: 'login', component: Login },
  { path: '/register', name: 'register', component: () => import('../views/Register.vue') },
  { path: '/home', name: 'home', component: () => import('../views/HomeView.vue') },
  { 
    path: '/goods/:id', // :id 占位符
    name: 'goodsDetail', 
    component: () => import('../views/GoodsDetail.vue') 
  },
  { 
    path: '/cart', 
    name: 'cart', 
    component: () => import('../views/Cart.vue') 
  },
  { 
    path: '/order/confirm', 
    name: 'orderConfirm', 
    component: () => import('../views/OrderConfirm.vue') 
  },
  {
    path: '/order/detail/:id',
    name: 'orderDetail',
    component: () => import('../views/OrderDetail.vue')
  },
  {
    path: '/shop/search',
    name: 'shopSearch',
    component: () => import('../views/ShopSearchResult.vue')
  },
  { 
    path: '/shop/:id', 
    name: 'shopDetail', 
    component: () => import('../views/ShopDetail.vue') 
  },
  
  // --- 用户中心路由 ---
  {
    path: '/user',
    component: () => import('../views/UserCenter.vue'),
    redirect: '/user/info', // 默认显示个人信息
    children: [
      { 
        path: 'info', 
        name: 'userInfo', 
        component: () => import('../components/user/UserInfo.vue') 
      },
      { 
        path: 'address', 
        name: 'userAddress', 
        component: () => import('../components/user/UserAddress.vue') 
      },
      { 
        path: 'order', 
        name: 'userOrder', 
        component: () => import('../components/user/UserOrder.vue') 
      }
    ]
  },

// 后台管理路由
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    redirect: () => {
      //从 localStorage 获取当前登录的用户信息
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          const user = JSON.parse(userStr)
          if (user.type === 2) {
            return '/admin/my-shop' // 跳转到我的店铺
          }
        } catch (e) {
          console.error('解析用户信息失败', e)
        }
      }
      return '/admin/info-admin'
    },
    children: [
      //《超级管理员
      // 信息管理员管理 
      {
        path: 'info-admin',
        name: 'infoAdminManage',
        component: () => import('../views/admin/InfoAdminManage.vue'),
        meta: { title: '信息管理员管理' }
      },
      // 前端用户管理
      {
        path: 'front-user',
        name: 'frontUserManage',
        component: () => import('../views/admin/FrontUserManage.vue'),
        meta: { title: '前端用户管理' }
      },
      // 查看店铺信息
      {
        path: 'shop-view',
        name: 'adminShopView',
        component: () => import('../views/admin/AdminShopView.vue'),
        meta: { title: '店铺信息查看' }
      },

      //《信息管理员
      //商铺管理
      {
        path: 'my-shop',
        name: 'myShopManage',
        component: () => import('../views/admin/MyShopManage.vue'),
        meta: { title: '我的店铺管理' }
      },
      //商品管理
      {
        path: 'my-goods',
        name: 'myGoodsManage',
        component: () => import('../views/admin/MyGoodsManage.vue'),
        meta: { title: '我的商品管理' }
      },
      //订单管理
      {
        path: 'my-order',
        name: 'myOrderManage',
        component: () => import('../views/admin/MyShopOrder.vue'), 
        meta: { title: '店铺订单管理' }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router