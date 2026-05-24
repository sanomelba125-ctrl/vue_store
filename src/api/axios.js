import axios from 'axios'
import qs from 'qs'
import { Message } from 'element-ui'
import router from '@/router'

axios.defaults.baseURL = "http://localhost:8089/store"; 

// 请求拦截器自动携带 Token
axios.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['token'] = token; 
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// 响应拦截器
axios.interceptors.response.use(res => {
    const result = res.data;
    const code = result.statusCode; 

    if (!code) return Promise.resolve(result);

    switch (code) {
        case '200':
            return Promise.resolve(result); 
        
        case '600': 
            Message.error('登录已过期，请重新登录');
            localStorage.removeItem('token');
            localStorage.removeItem('user');  

            window.location.href = '/#/'; 
            
            // 返回一个永远 pending 的 Promise，阻止后续 .then() 执行，
            // 同时避免 unhandledrejection 触发 webpack overlay
            return new Promise(() => {});

        case '400':
            Message.error(result.message || '操作失败');
            return Promise.reject(result.message);
        
        case '401':
            Message.error('权限不足');
            return Promise.reject('权限不足');
            
        case '404':
            Message.error('接口不存在');
            return Promise.reject('接口不存在');
            
        case '500':
            Message.error('服务器内部错误');
            return Promise.reject('服务器内部错误');
            
        default:
            Message.error(result.message || '未知错误');
            return Promise.reject('未知的错误');
    }
}, err => {
    console.error(err);
    Message.error('网络连接异常');
    return Promise.reject(err);
});

// GET 请求
export function get(url, params) {
    return axios({
        method: 'get',
        url: url,
        params: params
    })
}

// POST 请求 (表单)
export function post(url, params) {
    return axios({
        method: 'post',
        url: url,
        data: params,
        transformRequest: [function (data) {
            return qs.stringify(data, { allowDots: true })
        }],
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
}

// POST JSON 请求
export function postJson(url, params) {
    return axios({
        method: 'post',
        url: url,
        data: params,
        headers: { 'Content-Type': 'application/json' }
    })
}

// axios.js 中新增
export function postForm(url, params) {
    return axios({
        method: 'post',
        url: url,
        params: params,
        responseType: 'text' // 不解析为 JSON
    })
}