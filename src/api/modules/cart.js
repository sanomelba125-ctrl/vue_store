import { get, post, postJson } from '../axios'

// 获取购物车列表
export function getCartList(params) {
    return get('/cart/list', params)
}

//修改购物车数量
export function updateCartNumber(id, number) {
    return post('/cart/updateNumber', { id, number })
}

// 删除购物车商品
export function deleteCart(ids) {
    return post('/cart/delete', { ids })
}

// 加入购物车
export function addCart(data) {
    return postJson('/cart/add', data)
}