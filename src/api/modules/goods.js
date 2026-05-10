import { get, post, postJson } from '../axios'

//首页轮播图
export function getHotGoods() {
    return get('/goods/hot')
}

//商品列表
//后端参数:pageNum,pageSize,name,shopId(商店)，categoryId(分类)
export function getGoodsList(params) {
    return get('/goods/list', params)
}

//商品详情
//后端参数:id
export function getGoodsDetail(id) {
    return get(`/goods/detail/${id}`)
}

// --- 信息管理员 ---
// 获取我的商品
export function getMyGoods(params) {
    return get('/goods/my', params)
}
// 保存商品
export function saveGoods(data) {
    return postJson('/goods/save', data)
}
// 删除商品
export function deleteGoods(id) {
    return post('/goods/delete', { id })
}
// 上下架
export function updateGoodsStatus(id, status) {
    return post('/goods/status', { id, status })
}
