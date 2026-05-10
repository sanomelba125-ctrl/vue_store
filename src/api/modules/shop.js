import { get, post, postJson } from '@/api/axios'

// 获取店铺详情
export function getShopDetail(id) {
    return get(`/shop/detail/${id}`)
}
// 搜索店铺列表(公开)
export function getShopList(params) {
    return get('/shop/list', params)
}

// --- 信息管理员 ---
// 获取我的店铺
export function getMyShops(params) {
    return get('/shop/my', params)
}
// 保存店铺
export function saveShop(data) {
    return postJson('/shop/save', data)
}
// 删除店铺
export function deleteShop(id) {
    return post('/shop/delete', { id })
}