module.exports = {
  devServer: {
    host: '0.0.0.0',
    port: 8080,
    disableHostCheck: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',  // 本地开发时，后端运行在 3000 端口
        // target: 'http://47.114.96.127:3000',  // 如果后端在远程服务器，取消注释这行并注释上面那行
        changeOrigin: true
      }
    }
  }
}

