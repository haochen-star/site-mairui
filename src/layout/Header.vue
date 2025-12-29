<template>
  <div>
    <div class="app-header">
      <span>您好，欢迎来到 合肥迈锐生物科技有限公司 官方网站！</span>
      <span>TEL:177 3022 1670</span>
    </div>
    <el-row style="background-color: #fff">
      <el-col :span="8">
        <div style="text-align: center" class="app-logo">
          <img src="~@/assets/logo.png" width="238" height="50" />
        </div>
      </el-col>
      <el-col :span="16">
        <el-menu
          :default-active="activeIndex"
          class="el-menu-demo"
          mode="horizontal"
          @select="handleSelect"
          background-color="#fff"
          text-color="#333"
          active-text-color="#51aabd"
        >
          <el-menu-item
            v-for="item in routers"
            :key="item.name"
            :index="item.name"
            >{{ item.meta.title }}</el-menu-item
          >
        </el-menu>
      </el-col>
    </el-row>
    <div class="image-container mb10">
      <img
        v-if="this.activeIndex === 'Home'"
        class="home-img"
        src="~@/assets/home.jpg"
        width="100%"
      />
      <img v-else src="~@/assets/detection.jpg" />
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {}
  },
  computed: {
    activeIndex() {
      // 获取当前路由的名称
      const currentRouteName = this.$route.name
      // 检查当前路由是否是 product 的子路由
      const isProductChild = this.$route.matched.some((route) =>
        route.path.startsWith('/product')
      )
      // 如果是 product 的子路由，返回 product 的名称
      return isProductChild ? 'Product' : currentRouteName
    },
    routers() {
      return this.$router.options.routes[0].children || []
    }
  },
  methods: {
    handleSelect(key, keyPath) {
      console.log(key, keyPath)
      this.$router.push({ path: `/${key}` })
    }
  }
}
</script>

<style lang="scss" scoped>
.app-header {
  height: 46px;
  background-color: #51aabd;
  color: #fff;
  font-weight: 700;
  font-size: 16px;
  line-height: 46px;
  display: flex;
  justify-content: space-around;
}
.app-logo {
  overflow: hidden;
  height: 60px;
  align-content: end;
}
.el-menu-demo {
  height: 100%;
}
.image-container {
  width: 100%;
  height: auto;
  overflow: hidden;
}
.home-img {
  animation: zoom 3s infinite alternate; /* 持续3秒，无限次循环，来回缩放 */
}

@keyframes zoom {
  0% {
    transform: scale(1);
  } /* 初始大小 */
  100% {
    transform: scale(1.1);
  } /* 最终大小 */
}
</style>
