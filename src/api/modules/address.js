import { get, postJson, post } from '@/api/axios'

// 1. 获取地址列表
export function getAddressList(userId) {
    return get(`/address/list/${userId}`)
}

// 2. 新增地址
export function addAddress(data) {
    return postJson('/address/add', data)
}

// 3. 修改地址
export function updateAddress(data) {
    return postJson('/address/update', data)
}

// 4. 删除地址
export function deleteAddress(id) {
    return post('/address/delete', { id })
}