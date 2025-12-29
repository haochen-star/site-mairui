<template>
  <div>
    <el-tabs
      v-if="!detailName && !detailTitle"
      v-model="activeName"
      tab-position="left"
    >
      <el-tab-pane name="1" label="形态病理检测">
        <ServiceTab :data="data1" tabType="1" />
      </el-tab-pane>
      <el-tab-pane name="2" label="生化检测">
        <ServiceTab :data="data2" tabType="2"
      /></el-tab-pane>
      <el-tab-pane name="3" label="分子病理">
        <ServiceTab :data="data3" tabType="3"
      /></el-tab-pane>
      <el-tab-pane name="4" label="超微病理">
        <ServiceTab :data="data4" tabType="4"
      /></el-tab-pane>
    </el-tabs>
    <RouterView v-else />
  </div>
</template>

<script>
import ServiceTab from '@/commponents/ServiceTab'
export default {
  components: {
    ServiceTab
  },
  data() {
    return {
      activeName: '1'
    }
  },
  computed: {
    detailTitle() {
      return this.$route.params.title
    },
    detailName() {
      return this.$route.params.name
    },
    data1() {
      return this.$store.state.serviceData.data1
    },
    data2() {
      return this.$store.state.serviceData.data2
    },
    data3() {
      return this.$store.state.serviceData.data3
    },
    data4() {
      return this.$store.state.serviceData.data4
    }
  }
}
</script>

<style lang="scss" scoped></style>
