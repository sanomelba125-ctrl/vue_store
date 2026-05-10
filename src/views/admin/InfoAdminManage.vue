<template>
  <div class="page-container">
    <div class="filter-container">
      <el-input v-model="query.keyword"
       placeholder="用户名/昵称" 
       style="width: 200px;" 
       @keyup.enter.native="loadData" clearable>
      </el-input>
      <el-button type="primary" icon="el-icon-search" @click="handleSearch">
        搜索
      </el-button>
      <el-button type="success" icon="el-icon-plus" @click="handleCreate">
        新增管理员
      </el-button>
    </div>

    <el-table :data="list" v-loading="loading" border style="width: 100%">
      <el-table-column prop="username" label="用户名" width="150"></el-table-column>
      <el-table-column prop="nickname" label="昵称" width="150"></el-table-column>
      <el-table-column prop="mobile" label="手机号" width="150"></el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.useful === 1 ? 'success' : 'danger'">
            {{ scope.row.useful === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180"></el-table-column>
      
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button 
          type="primary" 
          size="mini" 
          @click="handleEdit(scope.row)">
          编辑
          </el-button>
          
          <el-button 
            v-if="scope.row.useful === 1" 
            type="danger" 
            size="mini"
            @click="handleStatus(scope.row, 0)">
            禁用
          </el-button>
          <el-button 
            v-else 
            type="success" 
            size="mini" 
            @click="handleStatus(scope.row, 1)">
            启用
          </el-button>

          <el-button 
            type="danger" 
            size="mini" 
            icon="el-icon-delete"
            @click="handleDelete(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
       <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="query.pageNum"
        :page-sizes="[10, 20, 30, 50]"
        :page-size="query.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        background>
      </el-pagination>
    </div>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px">
      <el-form :model="form" :rules="rules" ref="dataForm" label-width="80px">
        
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" placeholder="登录名 (不可重复)"></el-input>
        </el-form-item>
        
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入登录密码"></el-input>
        </el-form-item>

        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="form.mobile"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email"></el-input>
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
import { getAdminUserList, saveInfoAdmin, changeUserStatus, deleteUser } from '@/api/modules/admin'
export default {
  name: 'InfoAdminManage',
  data() {
    return {
      list: [],
      total: 0,
      loading: false,
      query: {
        pageNum: 1,
        pageSize: 10,
        type: 2, // 信息管理员
        keyword: ''
      },
      dialogVisible: false,
      dialogTitle: '',
      form: {
        id: '',
        username: '',
        password: '', // 增加密码字段
        nickname: '',
        mobile: '',
        email: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
        nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
        mobile: [{ required: true, message: '请输入手机号', trigger: 'blur' },
          //正则表达式,以数字 1 开头,第二位数字必须是 3 到 9 之间的任意一个数字,后面紧接着必须是 9 个数字
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    // 删除处理方法
    handleDelete(row) {
      this.$confirm(`确定要彻底删除管理员 [${row.username}] 吗?`, '严重警告', { 
        type: 'warning',
        confirmButtonText: '确定删除',
        cancelButtonText: '取消'
      }).then(() => {
        deleteUser(row.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('删除成功')
            
            // 如果当前页的数据条数等于1，且当前页码大于1，则需要回退
            if (this.list.length === 1 && this.query.pageNum > 1) {
              this.query.pageNum -= 1
            }
            
            this.loadData()
          } else {
            this.$message.error(res.message)
          }
        })
      }).catch(() => {})
    },
    loadData() {
      this.loading = true
      getAdminUserList(this.query).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.list = res.data.records
          this.total = res.data.total
        }
      })
    },
    handleSearch() {
      this.query.pageNum = 1
      this.loadData()
    },
    handleSizeChange(val) {
      this.query.pageSize = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.query.pageNum = val
      this.loadData()
    },
    handleCreate() {
      this.dialogTitle = '新增信息管理员'
      // 初始化表单，注意置空 id 和 password
      this.form = { id: '', username: '', password: '', nickname: '', mobile: '', email: '' }
      this.dialogVisible = true
      this.$nextTick(() => { this.$refs.dataForm.clearValidate() })
    },
    handleEdit(row) {
      this.dialogTitle = '编辑管理员'
      // 编辑时不需要带入密码，也不显示密码框
      this.form = { ...row, password: '' }
      this.dialogVisible = true
      // 编辑模式下移除密码的必填校验 (因为 v-if 隐藏了，element-ui 会自动处理，但为了保险可以手动移除)
      this.$nextTick(() => { this.$refs.dataForm.clearValidate() })
    },
    handleSubmit() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          saveInfoAdmin(this.form).then(res => {
            if (res.statusCode === '200') {
              this.$message.success(res.message)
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
      const action = status === 1 ? '启用' : '禁用'
      this.$confirm(`确定要${action}该用户吗?`, '提示', { type: 'warning' }).then(() => {
        changeUserStatus(row.id, status).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('操作成功')
            this.loadData()
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.page-container { 
  background: #fff; 
  padding: 20px; 
  border-radius: 4px; 
}
.filter-container { 
  margin-bottom: 20px; 
  display: flex;
  gap: 10px; 
  justify-content: center;/*水平居中*/
}
.pagination-container { 
  margin-top: 20px; 
  text-align: center; 
  }
</style>