<template>
  <div class="register-container">
    <el-card class="register-card">
      <div slot="header" class="register-header">
        <span>新用户注册</span>
        <el-button style="float: right; padding: 3px 0" type="text" @click="$router.push('/')">返回登录</el-button>
      </div>
      
      <el-form :model="regForm" :rules="rules" ref="regForm" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="regForm.username" placeholder="请输入用户名"></el-input>
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input type="password" v-model="regForm.password" placeholder="请输入密码" show-password></el-input>
        </el-form-item>
        
        <el-form-item label="昵称" prop="nickname">
           <el-input v-model="regForm.nickname" placeholder="请输入昵称"></el-input>
        </el-form-item>
        
        <el-form-item label="手机号" prop="mobile">
           <el-input v-model="regForm.mobile" placeholder="请输入手机号"></el-input>
        </el-form-item>
        
        <el-form-item label="性别">
          <el-radio-group v-model="regForm.sex">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="0">女</el-radio>
            <el-radio :label="2">保密</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" 
          @click="handleRegister" 
          :loading="loading" 
          style="width: 100%;">
          注册
        </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
// 引入 modules 下的 user 接口
import { register } from '@/api/modules/user'

export default {
  name: 'Register',
  data() {
    return {
      loading: false,
      regForm: {
        username: '',
        password: '',
        nickname: '',
        mobile: '',
        sex: 2
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
        mobile: [{ required: true, message: '请输入手机号', trigger: 'blur' },
          //正则表达式,以数字 1 开头,第二位数字必须是 3 到 9 之间的任意一个数字,后面紧接着必须是 9 个数字
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    handleRegister() {
      this.$refs.regForm.validate(valid => {
        if (valid) {
          this.loading = true;
          register(this.regForm).then(res => {
             this.loading = false;
             this.$message.success('注册成功，请登录');
             this.$router.push('/'); // 注册成功跳回登录页
          }).catch(() => {
             this.loading = false;
          });
        }
      });
    }
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #2d3a4b;
}
.register-card {
  width: 500px;
}
.register-header {
  font-weight: bold;
}
</style>