<template>
  <div class="login-container">
    <el-card class="login-card">
      <div slot="header" class="login-header">
        <span>电子商城系统 - 登录</span>
      </div>
      
      <el-form :model="loginForm" :rules="rules" ref="loginForm" label-width="0px">
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            prefix-icon="el-icon-user" 
            placeholder="请输入用户名">
          </el-input>
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input 
            type="password" 
            v-model="loginForm.password" 
            prefix-icon="el-icon-lock" 
            placeholder="请输入密码"
            show-password
            @keyup.enter.native="handleLogin">
          </el-input>
        </el-form-item>

        <el-form-item prop="code">
          <div style="display: flex; align-items: center;">
            <el-input 
              v-model="loginForm.code" 
              prefix-icon="el-icon-key" 
              placeholder="验证码"
              style="flex: 1; margin-right: 10px;"
              @keyup.enter.native="handleLogin">
            </el-input>
            <img 
              :src="captchaImg" 
              @click="refreshCaptcha" 
              style="cursor: pointer; height: 40px; border-radius: 4px; border: 1px solid #dcdfe6;" 
              title="点击刷新" 
            />
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            style="width: 100%;" 
            :loading="loading"
            @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
        
        <div style="text-align: right;">
          <el-button type="text" @click="$router.push('/register')">没有账号？去注册</el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { login, getCaptchaImage } from '@/api/modules/user'

export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: '',
        code: '', 
        uuid: ''  
      },
      captchaImg: '', // 存放图片的 Base64
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
        code: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
      },
      loading: false
    }
  },
  mounted() {
    this.refreshCaptcha();
  },

  methods: {
    // 获取/刷新验证码
    refreshCaptcha() {
      getCaptchaImage().then(res => {
        if (res.statusCode === '200') {
          this.captchaImg = res.data.img;
          this.loginForm.uuid = res.data.uuid;
        }
      });
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          login(this.loginForm).then(res => {
            this.loading = false;
            
            const token = res.data.token;
            const user = res.data.user;

            // 保存 Token 和用户信息
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            //同步更新 Vuex Store
            this.$store.commit('SET_USER', user);

            if (user.type === 3) {
                this.$router.push('/home'); 
            } else {
                this.$router.push('/admin');
            }

          }).catch(() => {
            this.loading = false;
            this.refreshCaptcha();
          });
        }
      });
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #2d3a4b; 
  background-image: url('https://img.zcool.cn/community/01f12658e48b81a801219c773b0634.jpg@1280w_1l_2o_100sh.jpg'); 
  background-size: cover;
}
.login-card {
  width: 400px;
  background: rgba(255, 255, 255, 0.95);
}
.login-header {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
}
</style>