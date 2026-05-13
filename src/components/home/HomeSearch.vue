<template>
  <div class="search-wrapper">
    <div class="search-content">
      <el-input 
        placeholder="请输入您想查找的商品或店铺..." 
        v-model="keyword" 
        class="search-input"
        clearable
        @keyup.enter.native="handleSearch">
        
        <el-select v-model="searchType" slot="prepend" placeholder="请选择">
          <el-option label="搜商品" value="goods"></el-option>
          <el-option label="搜店铺" value="shop"></el-option>
        </el-select>
        
        <el-button slot="append" icon="el-icon-search" @click="handleSearch">搜索</el-button>
      </el-input>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeSearch',
  props: {
    initKeyword: {
      type: String,
      default: ''
    },
    initType: {
      type: String,
      default: 'goods'
    }
  },
  data() {
    return {
      keyword: this.initKeyword,
      searchType: this.initType
    }
  },
  methods: {
    handleSearch() {
      // 将搜索参数发射给父组件处理
      this.$emit('search', {
        type: this.searchType,
        keyword: this.keyword
      })
    }
  }
}
</script>

<style scoped>
.search-wrapper {
  background-color: #fff;
  padding: 20px 0;
  display: flex;
  justify-content: center; 
  margin-bottom: 20px;
}

.search-content {
  width: 800px; 
  max-width: 90%;
}


.el-select {
  width: 110px;
}
</style>