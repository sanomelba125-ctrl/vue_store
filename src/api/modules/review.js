import { get, postJson } from '../axios'

// 提交评价
export function submitReview(data) {
    return postJson('/review/submit', data)
}

// 获取商品评价列表
export function getReviewList(goodsId, params) {
    return get(`/review/list/${goodsId}`, params)
}

// 获取商品评价统计
export function getReviewStats(goodsId) {
    return get(`/review/stats/${goodsId}`)
}

// 评价点赞/点踩
export function interactReview(data) {
    return postJson('/review/interact', data)
}

// 提交评论/回复
export function submitComment(data) {
    return postJson('/review/comment/submit', data)
}

// 获取评价的评论列表
export function getCommentList(reviewId, params) {
    return get(`/review/comment/list/${reviewId}`, params)
}

// 追加评价
export function appendReview(data) {
    return postJson('/review/append', data)
}

// 商家回复
export function merchantReplyReview(data) {
    return postJson('/review/merchant/reply', data)
}

// 获取订单项对应的评价(用于追评)
export function getReviewByOrderItem(orderItemId) {
    return get(`/review/item/${orderItemId}`)
}
