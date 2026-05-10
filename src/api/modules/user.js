import { get, postJson, post } from '../axios' // 引入上一层封装好的 axios

// 用户登录
export function login(data) {
    return postJson('/user/login', data)
}

// 用户注册
export function register(data) {
    return postJson('/user/register', data)
}

//获取图形验证码
export function getCaptchaImage() {
    return get('/user/captcha')
}

// 获取用户信息
export function getUserInfo(id) {
    return get(`/user/info/${id}`)
}

// 修改用户信息
export function updateUserInfo(data) {
    return postJson('/user/updateInfo', data)
}

// 退出登录
export function logout() {
    return post('/user/logout')
}