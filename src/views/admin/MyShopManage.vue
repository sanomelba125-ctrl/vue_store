<template>
  <div class="page-container">
    <div class="filter-container">
      <el-input 
        v-model="query.name" 
        placeholder="请输入店铺名称搜索" 
        style="width: 200px; margin-right: 10px;"
        @keyup.enter.native="handleSearch"
        clearable 
        @clear="handleSearch">
      </el-input>

      <el-button 
        type="primary" 
        icon="el-icon-search" 
        @click="handleSearch">
        搜索
      </el-button>

      <el-button 
        type="success" 
        icon="el-icon-plus" 
        @click="handleCreate">
        创建新店铺
      </el-button>
    </div>

    <el-table :data="list" v-loading="loading" border style="width: 100%; margin-top: 20px;">
      <el-table-column prop="shopname" label="店铺名称"></el-table-column>
      <el-table-column prop="address" label="店铺地址"></el-table-column>
      <el-table-column prop="telephone" label="联系电话"></el-table-column>
      <el-table-column prop="createTime" label="创建时间"></el-table-column>
      
      <el-table-column label="操作" align="center" width="200">
        <template slot-scope="scope">
          
          <el-button 
            type="primary" 
            size="mini" 
            @click="handleEdit(scope.row)">
            编辑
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

    <div class="pagination-container" v-if="total > 0">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageParams.pageNum"
        :page-sizes="[10, 20, 30, 50]" 
        :page-size="pageParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        background>
      </el-pagination>
    </div>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px">
      <el-form :model="form" :rules="rules" ref="dataForm" label-width="80px">
        <el-form-item label="店铺名称" prop="shopname">
          <el-input v-model="form.shopname" placeholder="请输入店铺名称"></el-input>
        </el-form-item>
        
        <el-form-item label="地址" prop="address">
          <el-input 
            v-model="form.address" placeholder="请输入地址">
          </el-input>
        </el-form-item>
        
        <el-form-item label="电话" prop="telephone">
          <el-input 
            v-model="form.telephone" placeholder="请输入联系电话">
          </el-input>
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
import { getMyShops, saveShop, deleteShop } from '@/api/modules/shop'

export default {
  name: 'MyShopManage',
 data() {
    return {
      list: [],
      loading: false,
      total: 0,
      pageParams: {
        pageNum: 1,
        pageSize: 10
      },
      // 搜索参数
      query: {
        name: ''
      },
      // 弹窗相关
      dialogVisible: false,
      dialogTitle: '',
      form: { id: '', shopname: '', address: '', telephone: '' },
      rules: {
        shopname: [{ required: true, message: '必填项', trigger: 'blur' }],
        telephone: [{ required: true, message: '请输入手机号', trigger: 'blur' },
          //正则表达式
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    loadData() {
      this.loading = true
      const params = {
        pageNum: this.pageParams.pageNum,
        pageSize: this.pageParams.pageSize,
        name: this.query.name || undefined
      }
      
      getMyShops(params).then(res => {
        this.loading = false
        if(res.statusCode === '200') {
          this.list = res.data.records
          this.total = res.data.total
        }
      }).catch(() => { this.loading = false })
    },

    // 搜索
    handleSearch() {
      this.pageParams.pageNum = 1 // 搜索时重置回第一页
      this.loadData()
    },
    // 每页条数变化
    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.pageParams.pageNum = 1
      this.loadData()
    },

    // 页码变化
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.loadData()
    },

    handleCreate() {
      this.dialogTitle = '创建店铺'
      this.form = { id: '', shopname: '', address: '', telephone: '' }
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.dataForm.clearValidate())
    },
    handleEdit(row) {
      this.dialogTitle = '编辑店铺'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.dataForm.validate(valid => {
        if(valid) {
          saveShop(this.form).then(res => {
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
    handleDelete(row) {
      this.$confirm('确定删除该店铺吗? 删除前请确保该店铺下无商品', '警告', { type: 'warning' }).then(() => {
        deleteShop(row.id).then(res => {
          if(res.statusCode === '200') {
            this.$message.success('删除成功')
            // 如果删除的是最后一页的唯一一条数据，且不是第一页，则回退一页
            if (this.list.length === 1 && this.pageParams.pageNum > 1) {
              this.pageParams.pageNum -= 1
            }
            this.loadData()
          } else {
            this.$message.error(res.message)
          }
        })
      }).catch(()=>{})
    }
  }
}
</script>

<style scoped>
.page-container { background: #fff; padding: 20px; }
.pagination-container {
  margin-top: 30px;
  padding-bottom: 20px;
  text-align: center;
}
.filter-container { margin-bottom: 20px; }
</style>