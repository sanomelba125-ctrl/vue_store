<template>
  <div class="address-container">
    <div class="header-box">

      <span class="title">收货地址管理</span>
      <el-button 
        type="primary" 
        size="small" 
        icon="el-icon-plus" 
        @click="openAddDialog">
        新增地址
      </el-button>

    </div>
    
    <el-table :data="addressList" border style="width: 100%" v-loading="loading">
      <el-table-column prop="receiverName" label="收货人" width="120"></el-table-column>
      <el-table-column prop="receiverMobile" label="手机号" width="150"></el-table-column>
      <el-table-column prop="detail" label="详细地址" show-overflow-tooltip></el-table-column>
      
      <el-table-column label="状态" width="100" align="center">
        <template slot-scope="scope">
          <el-tag type="success" size="small" v-if="scope.row.isDefault === 1">默认地址</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" align="center">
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

    <el-dialog :title="dialogTitle" :visible.sync="visible" width="500px" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="addressForm" label-width="90px">
        
        <el-form-item label="收货人" prop="receiverName">
          <el-input v-model="form.receiverName" placeholder="请输入收货人姓名"></el-input>
        </el-form-item>
        
        <el-form-item label="手机号" prop="receiverMobile">
          <el-input v-model="form.receiverMobile" placeholder="请输入11位手机号" maxlength="11"></el-input>
        </el-form-item>
        
        <el-form-item label="详细地址" prop="detail">
          <el-input type="textarea" :rows="2" v-model="form.detail" placeholder="无需省市区，直接输入详细地址"></el-input>
        </el-form-item>

        <el-form-item label="设为默认">
          <el-switch 
            v-model="form.isDefault" 
            :active-value="1" 
            :inactive-value="0">
          </el-switch>
        </el-form-item>

      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { getAddressList, addAddress, updateAddress, deleteAddress } from '@/api/modules/address'

export default {
  name: 'UserAddress',
  data() {
    return {
      loading: false,
      submitLoading: false,
      visible: false,
      dialogTitle: '新增地址',
      user: {},
      form: {
        id: '',
        userId: '',
        receiverName: '',
        receiverMobile: '',
        detail: '',
        isDefault: 0 // 0=否, 1=是
      },
      // 表单校验规则
      rules: {
        receiverName: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
        receiverMobile: [{ required: true, message: '请输入手机号', trigger: 'blur' },
          //正则校验
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ],
        detail: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
      }
    }
  },
  computed: {
    // 映射 Vuex 中的 addressList 到当前组件
    ...mapState(['addressList'])
  },
  mounted() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      this.user = JSON.parse(userStr)
      this.loadData()
    }
  },
  methods: {
    // 加载列表
    loadData() {
      this.loading = true
      //调用 Vuex 的 action，将数据存入全局状态管理
      this.$store.dispatch('fetchAddressList', this.user.id)
        .finally(() => {
          this.loading = false
        })
    },
    
    // 打开新增弹窗
    openAddDialog() {
      this.dialogTitle = '新增地址'
      // 重置表单
      this.form = { 
        userId: this.user.id, 
        receiverName: '', 
        receiverMobile: '', 
        detail: '', 
        isDefault: 0 
      }
      this.visible = true
      this.$nextTick(() => {
        if(this.$refs.addressForm) this.$refs.addressForm.clearValidate()
      })
    },

    // 打开编辑弹窗
    handleEdit(row) {
      this.dialogTitle = '修改地址'
      this.form = { ...row }
      this.visible = true
      this.$nextTick(() => {
        if(this.$refs.addressForm) this.$refs.addressForm.clearValidate()
      })
    },

    // 删除地址
    handleDelete(id) {
      this.$confirm('确定删除该地址吗?', '提示', { type: 'warning' }).then(() => {
        deleteAddress(id).then(res => {
          if(res.statusCode === '200'){
              this.$message.success('删除成功')
              this.loadData()
          } else {
              this.$message.error(res.message)
          }
        })
      }).catch(() => {})
    },

    // 提交表单
    handleSubmit() {
      this.$refs.addressForm.validate(valid => {
        if (valid) {
          this.submitLoading = true
          const api = this.form.id ? updateAddress : addAddress
          api(this.form).then(res => {
            this.submitLoading = false
            if (res.statusCode === '200') {
              this.$message.success('保存成功')
              this.visible = false
              this.loadData() // 重新加载
            } else {
              this.$message.error(res.message)
            }
          }).catch(() => {
            this.submitLoading = false
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.header-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}
.title {
  font-size: 16px; 
  font-weight: bold;
  color: #333;
}
</style>