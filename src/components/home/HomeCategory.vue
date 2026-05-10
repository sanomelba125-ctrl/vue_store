<template>
  <div class="category-box">
    <div class="cat-title">分类</div>
    <ul class="cat-list">
      <li 
        v-for="item in categoryList" 
        :key="item.id" 

        class="cat-item"
        :class="{ active: currentId === item.id }"

        @click="handleSelect(item)"
        @mouseenter="handleMouseEnter(item)"
        @mouseleave="handleMouseLeave"
      >
        <span class="cat-name">{{ item.name }}</span>

        <i class="el-icon-arrow-right" v-if="item.children && item.children.length > 0"></i>

        <div class="sub-category-popover" v-if="hoverItem && hoverItem.id === item.id && item.children && item.children.length > 0">
          <div 
            v-for="sub in item.children" 
            :key="sub.id" 
            class="sub-item"
            @click.stop="handleSelect(sub)" 
          >
            {{ sub.name }}
          </div>
        </div>
        
      </li>
    </ul>
  </div>
</template>

<script>
import { getCategoryTree } from '@/api/modules/category'

export default {
  name: 'HomeCategory',
  data() {
    return {
      categoryList: [],
      currentId: '',
      hoverItem: null//记录当前鼠标悬停的分类项
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      getCategoryTree().then(res => {
        if (res.statusCode === '200') {
          this.categoryList = res.data
        }
      })
    },
    handleSelect(item) {
      // 如果再次点击已选中的，则取消选中
      if (this.currentId === item.id) {
        this.currentId = ''
      } else {
        this.currentId = item.id
      }
      // 通知父组件
      this.$emit('category-click', this.currentId)
    },
    // 鼠标移入
    handleMouseEnter(item) {
      this.hoverItem = item
    },
    // 鼠标移出
    handleMouseLeave() {
      this.hoverItem = null
    }
  }
}
</script>

<style scoped>
.category-box {
  width: 200px;
  height: 300px; 
  background: #f1f1f1;
  box-sizing: border-box;
  color: #333;
  position: relative;
  z-index: 1000;
}
.cat-title {
  background: #f1f1f1;
  color: #000000;
  height: 40px;
  line-height: 40px;
  font-weight: bold;
  font-size: 16px;
}
.cat-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.cat-item {
  height: 40px;
  line-height: 40px;
  padding: 0 15px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
  position: relative;
}
.cat-item:hover {
  background-color: #ffe4dc;
  color: #333;
}
.cat-item.active {
  background-color: #333;
  color: #fff;
}

.sub-category-popover {
  position: absolute;
  left: 200px; 
  top: 0;
  width: 500px; 
  min-height: 40px;
  background: #fff;
  border: 1px solid #eee;
  box-shadow: 2px 2px 10px rgba(0,0,0,0.1);
  z-index: 999;
  padding: 10px;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
}

.sub-item {
  margin: 5px 15px;
  color: #666;
  font-size: 13px;
  font-weight: normal;
}
.sub-item:hover {
  color: #ff5000;
  text-decoration: underline;
}
</style>