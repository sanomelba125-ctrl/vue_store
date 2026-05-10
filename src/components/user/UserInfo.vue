<template>
  <div class="info-wrapper">
    <h3>基本信息</h3>
    <el-divider></el-divider>
    <el-form :model="form" :rules="rules" ref="form" label-width="80px" style="width: 400px;">
      
      <el-form-item label="用户名">
        <el-input v-model="form.username" disabled placeholder="用户名不可修改"></el-input>
      </el-form-item>
      
      <el-form-item label="昵称" prop="nickname">
        <el-input v-model="form.nickname" placeholder="请输入昵称"></el-input>
      </el-form-item>
      
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="form.mobile" placeholder="请输入手机号"></el-input>
      </el-form-item>
      
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
      </el-form-item>
      
      <el-form-item label="性别">
        <el-radio-group v-model="form.sex">
          <el-radio 
            v-for="item in $store.state.sexOptions" 
            :key="item.value" 
            :label="item.value">
            {{ item.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="handleUpdate" :loading="loading">保存修改</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { getUserInfo, updateUserInfo } from '@/api/modules/user'

export default {
  name: 'UserInfo',
  data() {
    return {
      loading: false,
      form: {
        id: '',
        username: '',
        nickname: '',
        mobile: '',
        email: '',
        sex: 2
      },
      rules: {
        nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
        mobile: [{ required: true, message: '请输入手机号', trigger: 'blur' },
          //正则表达式,以数字 1 开头,第二位数字必须是 3 到 9 之间的任意一个数字,后面紧接着必须是 9 个数字
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const localUser = JSON.parse(userStr)
        this.form.id = localUser.id
        // 从后端拉取最新数据
        getUserInfo(localUser.id).then(res => {
          if (res.statusCode === '200') {
            this.form = res.data
          }
        })
      }
    },
    handleUpdate() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.loading = true
          updateUserInfo(this.form).then(res => {
            this.loading = false
            if (res.statusCode === '200') {
              this.$message.success('修改成功')
              // 更新本地缓存
              if (res.data) {
                localStorage.setItem('user', JSON.stringify(res.data))
                this.form = res.data
              }
            } else {
              this.$message.error(res.message || '修改失败')
            }
          }).catch(() => {
            this.loading = false
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.info-wrapper { padding: 10px; }
</style>