<template>
  <div>
    <div class="detail-title">{{ detailName }}</div>
    <div class="detail-content">
      <div class="detail-content-img">
        <img :src="imgUrl" height="400px" />
      </div>
      <div class="detail-content-text">
        <h3>产品简介</h3>
        <p>
          {{ introduction }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ServiceDetail',
  computed: {
    detailTitle() {
      return this.$route.params.title
    },
    detailName() {
      return this.$route.params.name
    },
    detailType() {
      return this.$route.params.tabType
    },
    imgUrl() {
      try {
        // 尝试按原逻辑加载图片
        const imageUrl = require(`@/assets/${this.detailTitle}/${this.detailName}.jpg`)
        return imageUrl
      } catch (error) {
        // 如果图片不存在，则返回一个默认图片路径
        console.warn(
          `图片未找到：${this.detailTitle}/${this.detailName}.jpg, 使用默认图片代替.`
        )
        return require('@/assets/404.jpg') // 确保404.jpg存在且是你的默认图片路径
      }
    },
    introduction() {
      const serviceObj = this.$store.state.serviceData[
        `data${this.detailType}`
      ].find((item) => item.title === this.detailTitle)
      const { content } = serviceObj
      const contentObj = content.find((item) => item.name === this.detailName)
      return contentObj.introduction
    }
  }
}
</script>

<style lang="scss" scoped>
.detail-title {
  text-align: center;
  font-weight: 700;
  font-size: 20px;
}
.detail-content {
  padding: 20px 100px;
  &-img {
    text-align: center;
  }
  &-text {
    h3 {
      font-weight: 700;
      color: #333333a5;
    }
  }
}
</style>
