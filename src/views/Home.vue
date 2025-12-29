<template>
  <div>
    <div class="home-title text-center mb20">
      <div>
        <strong style="color: #000000" class="mr10">case</strong>
        <strong style="color: #ff8c00">show</strong>
      </div>
      <div>案例展示</div>
    </div>
    <div class="home-case mb20">
      <img width="20%" src="~@/assets/case1.jpg" />
      <img width="20%" src="~@/assets/case2.jpg" />
      <img width="20%" src="~@/assets/case3.jpg" />
      <img width="20%" src="~@/assets/case4.jpg" />
      <img width="20%" src="~@/assets/case5.jpg" />
    </div>
    <div class="home-content mb20">
      <el-row
        v-for="item in list"
        type="flex"
        :key="item.index"
        :class="{
          'image-left': isIndexOdd(item.index),
          'image-right': !isIndexOdd(item.index)
        }"
      >
        <el-col :span="12">
          <img :src="item.img" width="100%" height="100%" />
        </el-col>
        <el-col :span="12">
          <div class="content-item">
            <div class="content-item-line"></div>
            <div class="content-item-title">
              {{ item.index }} {{ item.title }}
            </div>
            <div class="content-item-content">
              {{ item.content }}
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <!-- <div class="home-video mb20">
      <video
        class="home-video-item"
        width="100%"
        height="100%"
        controls
        loop
        muted
        poster
        type="video/mp4"
        webkit-playsinline="true"
        x-webkit-airplay="true"
      >
        <source src="~@/assets/video.mp4" />
      </video>
    </div> -->
    <div class="home-cooperate text-center mb20">
      <div>
        <strong style="color: #cccccc; font-size: 32px">COOPERATE</strong>
      </div>
      <div><strong style="font-size: 22px">合作单位</strong></div>
      <div
        class="home-cooperate-item"
        v-for="(item, index) in logoList"
        :key="index"
      >
        <img width="210" height="132" :src="item.img" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      list: [
        {
          index: '01',
          title: '经营管理',
          content:
            '努力打造规模产业化、产品丰富化的多领域、高水准的研发平台。立足本土，实现校企合作，并与科研院所合作。',
          img: require('@/assets/img1.jpg')
        },
        {
          index: '02',
          title: '工艺设备',
          content:
            '先进的生产设备，技术与成熟工艺，严格质量控制，具备丰富的产品加工制造的经验与能力，确保为客户提供高质量产品。',
          img: require('@/assets/img2.jpg')
        },
        {
          index: '03',
          title: '市场开发',
          content:
            '本司一步一个脚印，强化市场网络的立体化布局，产品销售遍及全国各大城市，渗透到行业各领域，努力打造行业产品网络营销平台。',
          img: require('@/assets/img3.jpg')
        },
        {
          index: '04',
          title: '企业服务',
          content:
            '严格质量控制，具备丰富的产品加工制造的经验与能力，确保为客户提供高质量产品。同全球多家知名研发机构建立了长期、稳定的战略合作关系，保证技术与工艺的不断进步。',
          img: require('@/assets/img4.jpg')
        },
        {
          index: '05',
          title: '专业团队',
          content:
            '培养优秀行业内顶尖的、高素质的管理、技术人才，建立了一支强大的专业团队，为企业的强势发展奠定了坚实基础。',
          img: require('@/assets/img5.jpg')
        }
      ],
      logoList: [
        { img: require('@/assets/logo1.jpg') },
        { img: require('@/assets/logo2.jpg') },
        { img: require('@/assets/logo3.jpg') },
        { img: require('@/assets/logo4.jpg') },
        { img: require('@/assets/logo5.jpg') },
        { img: require('@/assets/logo6.jpg') },
        { img: require('@/assets/logo7.jpg') }
      ]
    }
  },
  methods: {
    isIndexOdd(index) {
      return +index % 2 !== 0
    }
  }
}
</script>

<style lang="scss" scoped>
.home-title {
  font-size: 42px;
}
.home-case {
  width: 100%;
}
.home-content {
  margin-left: 300px;
  margin-right: 300px;
  width: auto;
  padding: 0 20px;
  .image-left {
    flex-direction: row;
  }
  .image-right {
    flex-direction: row-reverse;
  }
  .el-col {
    min-width: 300px;
    .content-item {
      padding: 10px;
      &-title {
        font-family: '微软雅黑';
        color: #000080;
        font-weight: 700;
        font-size: 28px;
      }
      &-content {
        padding: 5px 0;
        line-height: 2;
        color: #666666;
        font-size: 16px;
      }
    }
  }
}
.home-video {
  background: #595959;
  background-image: url(~@/assets/background.jpg);
  text-align: center;
  &-item {
    max-width: 1340px;
    min-width: 0px;
    height: auto;
    max-height: none;
    min-height: 270px;
    margin-top: 30px;
    margin-left: auto;
    margin-right: auto;
    margin-bottom: 20px;
  }
}
.home-cooperate {
  background-color: #fff;
  &-item {
    display: inline-block;
    width: 20%;
    padding: 20px;
  }
}
</style>
