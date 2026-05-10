<template>
  <div class="page-container">
    <div class="filter-container">
      <el-input 
        v-model="query.name" 
        placeholder="商品名称" 
        style="width: 200px;" 
        clearable 
        @keyup.enter.native="handleSearch">
      </el-input>
      
      <el-select 
        v-model="query.shopId" 
        placeholder="全部店铺" 
        clearable 
        style="margin-left: 10px;" 
        @change="handleSearch">

        <el-option 
        v-for="shop in myShops" 
        :key="shop.id" :label="shop.shopname" :value="shop.id">
        </el-option>
      </el-select>

      <el-button 
        type="primary" 
        icon="el-icon-search"
        style="margin-left: 10px;" 
        @click="handleSearch">
          搜索
      </el-button>

      <el-button 
        type="success" 
        icon="el-icon-plus" 
        @click="handleCreate">
        发布商品
      </el-button>

    </div>

    <el-table :data="list" border style="width: 100%; margin-top: 20px;" v-loading="loading">
      <el-table-column label="图片" width="80">
         <template slot-scope="scope">
           <img :src="scope.row.pic" style="width: 50px; height: 50px; object-fit: cover;">
         </template>
      </el-table-column>

      <el-table-column prop="name" label="商品名称" show-overflow-tooltip></el-table-column>
      
      <el-table-column prop="price" label="价格" width="100">
         <template slot-scope="scope">¥ {{ scope.row.price }}</template>
      </el-table-column>
      
      <el-table-column prop="inventory" label="库存" width="100"></el-table-column>
      
      <el-table-column label="状态" width="100" align="center">
         <template slot-scope="scope">
           <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
             {{ scope.row.status === 1 ? '上架' : '下架' }}
           </el-tag>
         </template>
      </el-table-column>
      
      <el-table-column label="操作" align="center" width="220">

        <template slot-scope="scope">
          <el-button 
            type="primary" 
            size="mini" 
            @click="handleEdit(scope.row)">
            编辑
          </el-button>

          <el-button 
            v-if="scope.row.status === 1" 
            type="warning" 
            size="mini"
            @click="handleStatus(scope.row, 0)">
            下架
          </el-button>

          <el-button 
            v-else 
            type="success" 
            size="mini"
            @click="handleStatus(scope.row, 1)">
            上架
          </el-button>

          <el-button 
            type="danger" 
            size="mini" 
            @click="handleDelete(scope.row)">
            删除
        </el-button>

        </template>
      </el-table-column>
    </el-table>
    
    <div style="margin-top: 20px; text-align: center;">
      <el-pagination
        @size-change="(val) => { query.pageSize = val; loadData() }"
        @current-change="(val) => { query.pageNum = val; loadData() }"
        :current-page="query.pageNum"
        :page-sizes="[10, 20, 30, 50]"
        :page-size="query.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        background>
      </el-pagination>
    </div>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px">
      <el-form :model="form" :rules="rules" ref="dataForm" label-width="100px">
        <el-form-item label="所属店铺" prop="shopId">
          <el-select v-model="form.shopId" placeholder="请选择店铺" style="width: 100%;">
             <el-option v-for="shop in myShops" :key="shop.id" :label="shop.shopname" :value="shop.id"></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name"></el-input>
        </el-form-item>
        
        <el-form-item label="商品分类" prop="categoryId">
           <el-cascader 
             v-model="form.categoryId" 
             :options="categoryTree" 
             :props="{ label: 'name', value: 'id', children: 'children', emitPath: false, checkStrictly: true }"
             style="width: 100%;"
             placeholder="请选择分类">
           </el-cascader>
        </el-form-item>
        
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :precision="2" :min="0"></el-input-number>
        </el-form-item>
        
        <el-form-item label="库存" prop="inventory">
          <el-input-number v-model="form.inventory" :min="0" :step="1"></el-input-number>
        </el-form-item>
        
        <el-form-item label="商品图片" prop="pic">
          <el-upload
            class="avatar-uploader"
            action="http://localhost:8088/store/file/upload" 
            :show-file-list="false"
            :headers="uploadHeaders"
            :on-success="handleUploadSuccess">
            <img v-if="form.pic" :src="getImageUrl(form.pic)" class="avatar">
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
          </el-upload>
          <div style="margin-top: 5px;">
             <el-tag type="info" size="small" v-if="form.pic">已上传: {{ form.pic }}</el-tag>
          </div>
        </el-form-item>
        
        <el-form-item label="商品描述" prop="description">
          <el-input type="textarea" v-model="form.description" rows="3"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getMyGoods, saveGoods, deleteGoods, updateGoodsStatus } from '@/api/modules/goods'
import { getMyShops } from '@/api/modules/shop'
import { getCategoryTree } from '@/api/modules/category'

export default {
  name: 'MyGoodsManage',
  data() {
    return {
      list: [],
      total: 0,
      loading: false,

      myShops: [],
      
      categoryTree: [],
      query: {
        pageNum: 1,
        pageSize: 10,
        name: '',
        shopId: '' 
      },
      dialogVisible: false,
      dialogTitle: '',
      form: {
        id: '', 
        shopId: '', 
        categoryId: '', 
        name: '', 
        price: 0, 
        inventory: 100, 
        pic: '', 
        description: '', 
        status: 1
      },
      rules: {
        shopId: [{ required: true, message: '请选择店铺', trigger: 'change' }],
        name: [{ required: true, message: '必填', trigger: 'blur' }],
        price: [{ required: true, message: '必填', trigger: 'blur' }]
      },
      uploadHeaders: {
        token: localStorage.getItem('token') || ''
      },
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      // 获取我的店铺列表 
      getMyShops({ pageSize: 100 }).then(res => {
        if(res.statusCode === '200') {
          this.myShops = res.data.records
          this.loadData()
        }
      })
      
      // 获取分类树
      getCategoryTree().then(res => {
        if(res.statusCode === '200') this.categoryTree = res.data
      })
    },
    loadData() {
      this.loading = true
      // 调用 getMyGoods
      getMyGoods(this.query).then(res => {
        this.loading = false
        if(res.statusCode === '200') {
          this.list = res.data.records
          this.total = res.data.total

        } else {
          this.list = []
          this.total = 0
          if (res.message) this.$message.error(res.message)
        }
      }).catch(() => {
        this.loading = false
      })
    },
    handleSearch() {
      this.query.pageNum = 1
      this.loadData()
    },
    handleCreate() {
      this.dialogTitle = '发布商品'
      this.form = { 
          id: '', 
          shopId: this.query.shopId || '', 
          categoryId: '', 
          name: '', 
          price: 0, 
          inventory: 100, 
          pic: '', 
          description: '', 
          status: 1 
      }
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.dataForm.clearValidate())
    },
    // 上传成功回调
    handleUploadSuccess(res, file) {
      if (res.statusCode === '200') {
        // 后端返回的是 /image/xxx.jpg
        this.form.pic = res.data; 
        this.$message.success('图片上传成功');
      } else {
        this.$message.error(res.message || '上传失败');
      }
    },
    //上传时的实时预览照片辅助方法
    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return 'http://localhost:8088/store' + url
    },

    handleEdit(row) {
      this.dialogTitle = '编辑商品'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.dataForm.validate(valid => {
        if(valid) {
          saveGoods(this.form).then(res => {
            if(res.statusCode === '200') {
              this.$message.success('保存成功')
              this.dialogVisible = false
              this.loadData()
            } else {
              this.$message.error(res.message)
            }
          })
        }
      })
    },
    handleStatus(row, status) {
       const actionText = status === 1 ? '上架' : '下架';
       this.$confirm(`确认要${actionText}该商品吗?`, '提示', { type: 'warning' }).then(() => {
           
           updateGoodsStatus(row.id, status).then(res => {
              if(res.statusCode === '200') {
                 this.$message.success('操作成功');
                 this.loadData();
              }
           });
           
       }).catch(() => {});
    },
    handleDelete(row) {
      this.$confirm('确认删除?', '提示', { type: 'warning' }).then(() => {
         deleteGoods(row.id).then(res => {
            if(res.statusCode === '200') {
              this.$message.success('删除成功')
              this.loadData()
            }
         })
      }).catch(()=>{})
    }
  }
}
</script>

<style scoped>
/* 图片上传组件样式 */
.avatar-uploader >>> .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader >>> .el-upload:hover {
  border-color: #409EFF;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}
.avatar {
  width: 100px;
  height: 100px;
  display: block;
  object-fit: cover;
}
</style>