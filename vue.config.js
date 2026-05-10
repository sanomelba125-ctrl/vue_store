module.exports = {
    publicPath: '/',
    outputDir: 'dist', // 打包的目录
    lintOnSave: true, // 在保存时校验格式
    productionSourceMap: false, // 生产环境是否生成 SourceMap
    devServer: {
        open: true, // 启动服务后是否打开浏览器
        host: 'localhost',
        port: 8080, // 服务端口
        https: false,
        proxy: { // 解决跨域的代理配置
            '/crm': {
                target: 'http://localhost:8888',
                changeOrigin: true, // 开启跨域
                pathRewrite: {
                    '^/crm': '/crm'
                }
            }
        }

    }
}