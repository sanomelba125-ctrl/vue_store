import { get } from '@/api/axios'

// 获取分类树
export function getCategoryTree() {
    return get('/category/tree')
}