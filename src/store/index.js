import Vue from 'vue'
import Vuex from 'vuex'
import { getAddressList } from '@/api/modules/address'
import { getUserInfo } from '@/api/modules/user'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    sexOptions: [
      { label: '男', value: 1 },
      { label: '女', value: 0 },
      { label: '保密', value: 2 }
    ],
    addressList: [],

    //
    user: JSON.parse(localStorage.getItem('user') || '{}'),
  },
  getters: {
    defaultAddress: state => {
      return state.addressList.find(item => item.isDefault === 1) || {}
    },

    // 判断是否已登录
    isLoggedIn: state => {
      return !!localStorage.getItem('token')
    },

    //获取订单状态文字
    getOrderStatusText: (state) => (status) => {
      const map = {
        0: '待付款',
        1: '待发货',
        2: '已发货',
        3: '已完成',
        '-1': '已取消',
        '-2': '退单审核中',
        '-3': '退单成功',
        '-4': '强制退单',
        '-5': '退款申请驳回'
      }
      return map[status] || '未知'
    },

    // 获取订单状态颜色类型
    getOrderStatusType: (state) => (status) => {
      if (status === 1) return 'danger'   
      if (status === -2) return 'warning' 
      if (status === 2) return 'primary'  
      if (status === 3) return 'success'  
      if (status === 0) return 'info'     
      if (status === -5) return 'danger'  
      return 'info'
    },
    // 获取购物车数量
    cartCount: state => {
      if (state.user && state.user.etc && state.user.etc.cartCount) {
        return state.user.etc.cartCount;
      }
      return 0;
    },

  },
  mutations: {
    //设置地址列表
    SET_ADDRESS_LIST(state, list) {
      state.addressList = list
    },
    // 更新 User
    SET_USER(state, user) {
      state.user = user
      localStorage.setItem('user', JSON.stringify(user)) 
    }
  },
  actions: {

    fetchAddressList({ commit }, userId) {
      return new Promise((resolve, reject) => {
        getAddressList(userId).then(res => {
          if (res.statusCode === '200') {
            commit('SET_ADDRESS_LIST', res.data)
            resolve(res)
          } else {
            reject(res)
          }
        }).catch(error => {
          reject(error)
        })
      })
    },

    fetchUserInfo({ commit, state }) {
      if (!state.user || !state.user.id) return;
      return new Promise((resolve, reject) => {
        getUserInfo(state.user.id).then(res => {
          if (res.statusCode === '200') {
            commit('SET_USER', res.data) 
            resolve(res)
          }
        }).catch(err => {
          console.error(err)
        })
      })
    }
  
  },
  modules: {
  }
})