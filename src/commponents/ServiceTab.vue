<template>
  <div>
    <div class="item" v-for="item in data" :key="item.title">
      <div class="title">{{ item.title }}</div>
      <div class="content">
        <el-link
          :underline="false"
          v-for="service in item.content"
          :key="service.name"
          :href="`#/service/${tabType}/${item.title}/${service.name}`"
        >
          <el-icon class="el-icon-caret-right"></el-icon>
          {{ service.name }}
        </el-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    data: {
      type: Array,
      default: () => []
    },
    tabType: {
      type: String,
      default: ''
    }
  }
}
</script>

<style lang="scss" scoped>
.item {
  display: flex;
  margin-bottom: 20px;
  .title {
    text-align: center;
    height: 25px;
    width: 150px;
    color: #fff;
    background-color: #409eff;
    font-size: 16px;
    font-weight: bold;
    border-radius: 10px;
  }
  .content {
    flex: 1;
    font-size: 16px;
    .el-link {
      margin-left: 10px;
    }
  }
}
</style>
