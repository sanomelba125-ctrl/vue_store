<template>
  <div class="page-container">
    <div class="filter-container">
      <el-input v-model="query.keyword" placeholder="用户名/昵称" 
      style="width: 200px;" @keyup.enter.native="loadData" clearable></el-input>
      
      <el-button type="primary" icon="el-icon-search" @click="handleSearch">
        搜索
      </el-button>
    </div>

    <el-table :data="list" v-loading="loading" border style="width: 100%">
      <el-table-column prop="username" label="用户名" width="150"></el-table-column>
      <el-table-column prop="nickname" label="昵称" width="150"></el-table-column>
      <el-table-column prop="mobile" label="手机号" width="150"></el-table-column>
      <el-table-column label="积分" prop="points" width="100"></el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.useful === 1 ? 'success' : 'danger'">
            {{ scope.row.useful === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="注册时间" width="180"></el-table-column>
      
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button 
            type="primary" 
            size="mini" 
            @click="handleResetPwd(scope.row)">
            重置密码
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
  </div>
</template>

<script>
import { getAdminUserList, changeUserStatus, resetUserPassword, deleteUser } from '@/api/modules/admin'

export default {
  name: 'FrontUserManage',
  data() {
    return {
      list: [],
      total: 0,
      loading: false,
      query: {
        pageNum: 1,
        pageSize: 10,
        type: 3, // 前端用户
        keyword: ''
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    // 删除方法
    handleDelete(row) {
      this.$confirm(`确定删除用户 [${row.username}] 吗? 此操作不可恢复。`, '提示', { type: 'warning' }).then(() => {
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
    handleStatus(row, status) {
      const action = status === 1 ? '启用' : '禁用'
      this.$confirm(`确定要${action}用户 [${row.username}] 吗?`, '提示', { type: 'warning' }).then(() => {
        changeUserStatus(row.id, status).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('操作成功')
            this.loadData()
          }
        })
      }).catch(() => {})
    },
    handleResetPwd(row) {
      this.$confirm(`确定将用户 [${row.username}] 的密码重置为 123456 吗?`, '警告', { type: 'warning' }).then(() => {
        resetUserPassword(row.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success(res.message)
          } else {
            this.$message.error(res.message)
          }
        })
      }).catch(() => {})
    }
  }
}
</script>
<style scoped>
.page-container { background: #fff; padding: 20px; border-radius: 4px; }
.filter-container { margin-bottom: 20px; }
.pagination-container { margin-top: 20px; text-align: center; }
</style>