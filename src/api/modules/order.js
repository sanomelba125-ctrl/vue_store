import { get, post, postJson } from '../axios'

// 提交订单 (结算)
export function createOrder(data) {
    return postJson('/order/add', data)
}

// 获取订单列表
export function getOrderList(params) {
    return get('/order/list', params)
}

// 支付订单 (模拟)
export function payOrder(orderId) {
    return post('/order/pay', { orderId })
}

// 取消订单
export function cancelOrder(orderId) {
    return post('/order/cancel', { orderId })
}

// 确认收货
export function receiveOrder(orderId) {
    return post('/order/receive', { orderId })
}

// 订单详情
export function getOrderDetail(orderId) {
    return get(`/order/detail/${orderId}`)
}

// 支付宝支付后主动查询支付结果（不需要登录 token）
export function queryAlipayResult(orderNo) {
    return get('/api/alipay/query', { orderNo })
}


//信息管理员接口
// 获取商家订单列表
export function getShopOrderList(params) {
    return get('/order/shop/list', params)
}

// 发货
export function deliveryOrder(orderId) {
    return post('/order/delivery', { orderId })
}

// 审核退单
// data: { orderId, pass: true/false, reason }
export function auditRefund(data) {
    return postJson('/order/audit/refund', data)
}

// 强制退单
export function forceRefund(orderId, reason) {
    return post('/order/force/refund', { orderId, reason })
}

// 【新增】申请退款
export function applyRefund(orderId, reason) {
    return post('/order/refund/apply', { orderId, reason })
}

// 用户删除订单
export function deleteOrder(orderId) {
    return post('/order/delete', { orderId })
}

// 商家删除订单
export function deleteShopOrder(orderId) {
    return post('/order/shop/delete', { orderId })
}