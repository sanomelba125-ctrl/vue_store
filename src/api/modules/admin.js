import { get, post, postJson } from '@/api/axios'

// 获取用户列表 (type: 2=信息管理员, 3=前端用户)
export function getAdminUserList(params) {
    return get('/admin/user/list', params)
}

// 新增/修改信息管理员
export function saveInfoAdmin(data) {
    return postJson('/admin/user/save', data)
}

// 启用/禁用
export function changeUserStatus(id, useful) {
    return post('/admin/user/status', { id, useful })
}

// 重置密码
export function resetUserPassword(id) {
    return post('/admin/user/resetPwd', { id })
}

// 删除用户
export function deleteUser(id) {
    return post('/admin/user/delete', { id })
}