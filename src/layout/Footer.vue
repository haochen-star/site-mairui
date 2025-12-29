<template>
  <div class="footer">
    <div class="footer-content">
      <div class="footer-content-item">
        <span style="color: #ccc" class="mb20">企业概况</span>
        <el-link class="mb20" type="primary" src="">关于我们</el-link>
      </div>
      <div class="footer-content-item">
        <span style="color: #ccc" class="mb20">检查服务</span>
        <el-link class="mb20" type="primary" src="">形态病理检测</el-link>
      </div>
      <div class="footer-content-item">
        <span style="color: #ccc" class="mb20">联系我们</span>
        <div>
          <p class="mb20" style="font-size: 14px">电话：177 3022 1670</p>
          <p class="mb20" style="font-size: 14px">
            地址：安徽省合肥市北航合肥科学城创新研究院主楼9层906室
          </p>
          <p class="mb20" style="font-size: 14px">邮箱：462036756@qq.com</p>
        </div>
      </div>
      <div class="footer-content-item">
        <span style="color: #ccc" class="mb20">详情咨询</span>
        <img src="~@/assets/qrcode.png" width="100px" height="100px" alt="" />
      </div>
    </div>
    <div class="footer-text">
      <a href="https://beian.miit.gov.cn/" target="_blank"
        >浙ICP备2024098380号</a
      >
      合肥迈锐生物科技有限公司 Copyright All Rights Reserved
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {}
  }
}
</script>

<style lang="scss" scoped>
.footer {
  background-color: #333333;
  &-content {
    height: 240px;
    display: flex;
    justify-content: space-around;
    padding: 30px;
    &-item {
      color: #fff;
      display: flex;
      flex-direction: column;
    }
  }
  &-text {
    color: #a9a9a9;
    font-size: 14px;
    line-height: 30px;
    text-align: center;
    height: 30px;
  }
}
</style>
