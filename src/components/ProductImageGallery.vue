<template>
  <div>
    <!-- 产品图片轮播图 -->
    <div v-if="imageList.length > 0" class="carousel-container">
      <el-carousel
        v-if="imageList.length > 1"
        :loop="true"
        :autoplay="false"
        :arrow="'always'"
        height="460px"
        indicator-position="outside"
        @change="handleCarouselChange"
      >
        <el-carousel-item
          v-for="(imgUrl, index) in imageList"
          :key="index"
        >
          <div class="carousel-item-wrapper">
            <div
              class="image-wrapper"
              @click="showImagePreview(index)"
            >
              <img
                :src="getImageUrl(imgUrl)"
                :alt="`产品图片 ${index + 1}`"
                class="product-img"
                @load="onImageLoad(index)"
                @error="onImageError(index)"
                v-show="!imageLoadingStates[index] && !imageErrorStates[index]"
              />
              <div v-if="imageLoadingStates[index]" class="image-slot">
                <i class="el-icon-loading"></i>
                <span>加载中...</span>
              </div>
              <div v-if="imageErrorStates[index]" class="image-slot">
                <i class="el-icon-picture-outline"></i>
                <span>图片加载失败</span>
              </div>
            </div>
            <!-- 图片描述 -->
            <div v-if="imageDescriptions[index]" class="image-description">
              <el-tooltip
                :content="imageDescriptions[index]"
                placement="top"
                effect="dark"
                :disabled="!descriptionOverflowStates[index]"
              >
                <div class="description-text" :ref="`desc-${index}`">
                  {{ imageDescriptions[index] }}
                </div>
              </el-tooltip>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
      
      <!-- 单张图片时直接显示，不使用轮播 -->
      <div v-else class="single-image-wrapper">
        <div
          class="image-wrapper"
          @click="showImagePreview(0)"
        >
          <img
            :src="getImageUrl(imageList[0])"
            :alt="`产品图片 1`"
            class="product-img"
            @load="onImageLoad(0)"
            @error="onImageError(0)"
            v-show="!imageLoadingStates[0] && !imageErrorStates[0]"
          />
          <div v-if="imageLoadingStates[0]" class="image-slot">
            <i class="el-icon-loading"></i>
            <span>加载中...</span>
          </div>
          <div v-if="imageErrorStates[0]" class="image-slot">
            <i class="el-icon-picture-outline"></i>
            <span>图片加载失败</span>
          </div>
        </div>
        <!-- 图片描述 -->
        <div v-if="imageDescriptions[0]" class="image-description">
          <el-tooltip
            :content="imageDescriptions[0]"
            placement="top"
            effect="dark"
            :disabled="!descriptionOverflowStates[0]"
          >
            <div class="description-text" :ref="`desc-0`">
              {{ imageDescriptions[0] }}
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>
    
    <!-- 图片预览对话框 -->
    <el-dialog
      :visible.sync="previewVisible"
      width="80%"
      :show-close="true"
      center
      class="image-preview-dialog"
    >
      <div class="preview-container">
        <img
          :src="getImageUrl(currentPreviewImage)"
          alt="产品图片预览"
          class="preview-img"
        />
      </div>
      <!-- 多图导航 -->
      <div v-if="imageList.length > 1" class="preview-nav">
        <el-button
          icon="el-icon-arrow-left"
          circle
          @click="prevImage"
          :disabled="currentPreviewIndex === 0"
        ></el-button>
        <span class="preview-counter">{{ currentPreviewIndex + 1 }} / {{ imageList.length }}</span>
        <el-button
          icon="el-icon-arrow-right"
          circle
          @click="nextImage"
          :disabled="currentPreviewIndex === imageList.length - 1"
        ></el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ProductImageGallery',
  props: {
    // 原始产品数据，用于解析图片和描述
    originalProduct: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      currentIndex: 0, // 当前轮播图显示的图片索引
      imageLoadingStates: {}, // 每张图片的加载状态 { index: boolean }
      imageErrorStates: {}, // 每张图片的错误状态 { index: boolean }
      descriptionOverflowStates: {}, // 每张图片描述是否超出 { index: boolean }
      previewVisible: false, // 图片预览对话框显示状态
      currentPreviewIndex: 0 // 当前预览的图片索引
    }
  },
  computed: {
    /**
     * 解析图片字符串，支持逗号分隔的多图
     * 直接从原始数据的 details.img 获取
     */
    imageList() {
      if (!this.originalProduct || !this.originalProduct.details || !this.originalProduct.details.img) {
        return []
      }
      const imgStr = this.originalProduct.details.img
      // 按逗号分割，去除空白字符
      return imgStr
        .split(',')
        .map(url => url.trim())
        .filter(url => url.length > 0)
    },
    /**
     * 当前预览的图片 URL
     */
    currentPreviewImage() {
      if (this.imageList.length > 0 && this.currentPreviewIndex < this.imageList.length) {
        return this.imageList[this.currentPreviewIndex]
      }
      return ''
    },
    /**
     * 解析图片描述，支持两种格式：
     * 1. 图1,描述1,图2,描述2 - 用"图x,"来分割
     * 2. 图,描述1,图,描述2 - 用"图,"来分割（无数字）
     * 3. 描述1;描述2 - 用英文分号";"来分割
     */
    imageDescriptions() {
      // 直接从原始数据的 details.imgDesc 获取
      if (!this.originalProduct || !this.originalProduct.details || !this.originalProduct.details.imgDesc) {
        return []
      }
      
      const imgDescStr = this.originalProduct.details.imgDesc
      const descriptions = []
      
      // 检查是否包含"图"关键字（可能是"图数字,"或"图,"格式）
      const hasFigureFormat = /图/.test(imgDescStr)
      
      if (hasFigureFormat) {
        // 格式1或2：图1,描述1,图2,描述2 或 图,描述1,图,描述2
        // 先尝试匹配"图数字,"格式
        const patternWithNum = /图(\d+)[,，]([^图]*)/g
        let match
        const descMap = {}
        let hasNumberedFormat = false
        
        // 尝试匹配带数字的格式
        while ((match = patternWithNum.exec(imgDescStr)) !== null) {
          hasNumberedFormat = true
          const figureNum = parseInt(match[1], 10) - 1 // 转换为索引（从0开始）
          const desc = match[2].trim()
          if (desc) {
            descMap[figureNum] = desc
          }
        }
        
        if (hasNumberedFormat) {
          // 按照图片顺序填充描述
          for (let i = 0; i < this.imageList.length; i++) {
            descriptions.push(descMap[i] || '')
          }
        } else {
          // 格式2：图,描述1,图,描述2 - 用"图,"分割（无数字）
          const parts = imgDescStr.split(/图[,，]/).map(part => part.trim()).filter(part => part.length > 0)
          for (let i = 0; i < this.imageList.length; i++) {
            descriptions.push(parts[i] || '')
          }
        }
      } else {
        // 格式3：描述1;描述2 - 用英文分号分割
        const descArray = imgDescStr.split(';').map(desc => desc.trim()).filter(desc => desc.length > 0)
        
        // 按照图片数量填充描述
        for (let i = 0; i < this.imageList.length; i++) {
          descriptions.push(descArray[i] || '')
        }
      }
      
      return descriptions
    }
  },
  watch: {
    // 监听图片列表变化，重置状态
    imageList: {
      handler() {
        const imageCount = this.imageList.length
        this.currentIndex = 0 // 重置到第一张
        this.imageLoadingStates = {}
        this.imageErrorStates = {}
        this.descriptionOverflowStates = {}
        for (let i = 0; i < imageCount; i++) {
          this.$set(this.imageLoadingStates, i, true)
          this.$set(this.imageErrorStates, i, false)
          this.$set(this.descriptionOverflowStates, i, false)
        }
        // 检查描述是否超出
        this.$nextTick(() => {
          this.checkDescriptionOverflow()
        })
      },
      immediate: true
    },
    // 监听图片描述变化，检查是否超出
    imageDescriptions: {
      handler() {
        this.$nextTick(() => {
          this.checkDescriptionOverflow()
        })
      },
      deep: true
    }
  },
  mounted() {
    // 组件挂载后检查描述是否超出
    this.$nextTick(() => {
      this.checkDescriptionOverflow()
    })
  },
  updated() {
    // 组件更新后检查描述是否超出
    this.$nextTick(() => {
      this.checkDescriptionOverflow()
    })
  },
  methods: {
    /**
     * 获取图片 URL
     * 如果是相对路径，需要添加 API 基础 URL
     */
    getImageUrl(imgPath) {
      if (!imgPath) return ''
      // 如果是完整 URL，直接返回
      if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
        return imgPath
      }
      // 如果是 base64，直接返回
      if (imgPath.startsWith('data:')) {
        return imgPath
      }
      // 如果是相对路径，添加 API 基础 URL
      const baseURL = process.env.VUE_APP_API_BASE_URL || ''
      return baseURL + imgPath
    },

    /**
     * 图片加载成功
     */
    onImageLoad(index) {
      this.$set(this.imageLoadingStates, index, false)
      this.$set(this.imageErrorStates, index, false)
    },

    /**
     * 图片加载失败
     */
    onImageError(index) {
      this.$set(this.imageLoadingStates, index, false)
      this.$set(this.imageErrorStates, index, true)
    },

    /**
     * 显示图片预览
     */
    showImagePreview(index) {
      if (!this.imageErrorStates[index]) {
        this.currentPreviewIndex = index
        this.previewVisible = true
      }
    },

    /**
     * 轮播图切换事件处理
     */
    handleCarouselChange(index) {
      this.currentIndex = index
    },

    /**
     * 预览对话框：上一张图片
     */
    prevImage() {
      if (this.currentPreviewIndex > 0) {
        this.currentPreviewIndex--
      }
    },

    /**
     * 预览对话框：下一张图片
     */
    nextImage() {
      if (this.currentPreviewIndex < this.imageList.length - 1) {
        this.currentPreviewIndex++
      }
    },

    /**
     * 检查所有描述是否超出显示区域
     */
    checkDescriptionOverflow() {
      if (!this.imageDescriptions || this.imageDescriptions.length === 0) {
        return
      }
      
      this.imageDescriptions.forEach((desc, index) => {
        if (!desc) {
          this.$set(this.descriptionOverflowStates, index, false)
          return
        }
        
        const descElement = this.$refs[`desc-${index}`]
        if (!descElement || !descElement[0]) {
          this.$set(this.descriptionOverflowStates, index, false)
          return
        }
        
        const element = descElement[0]
        const isOverflow = element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth
        this.$set(this.descriptionOverflowStates, index, isOverflow)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.carousel-container {
  margin: 20px 0;
  width: 600px;
  margin-left: auto;
  margin-right: auto;
  
  // el-carousel 样式调整
  ::v-deep .el-carousel {
    .el-carousel__container {
      height: 460px;
    }
    
    .el-carousel__item {
      .carousel-item-wrapper {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 600px;
      }
    }
    
    // 指示器样式 - 使用主题色
    .el-carousel__indicators {
      .el-carousel__indicator {
        .el-carousel__button {
          background-color: #dcdfe6;
          
          &:hover {
            background-color: #409eff;
          }
        }
        
        &.is-active {
          .el-carousel__button {
            background-color: #409eff;
          }
        }
      }
    }
    
    // 箭头样式 - 使用主题色并添加透明效果
    .el-carousel__arrow {
      background-color: rgba(64, 158, 255, 0.7);
      border-color: rgba(64, 158, 255, 0.7);
      color: #fff;
      
      &:hover {
        background-color: rgba(64, 158, 255, 0.9);
        border-color: rgba(64, 158, 255, 0.9);
      }
      
      .el-icon-arrow-left,
      .el-icon-arrow-right {
        color: #fff;
      }
    }
  }
  
  .single-image-wrapper {
    display: flex;
    flex-direction: column;
    width: 600px;
  }
  
  .image-wrapper {
    position: relative;
    width: 600px;
    height: 400px;
    flex-shrink: 0;
    cursor: pointer;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    background-color: #f5f5f5;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.3s;
    overflow: hidden;
    
    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .product-img {
      max-width: 600px;
      max-height: 400px;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 4px;
    }
    
    .image-slot {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: #909399;
      font-size: 14px;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      
      i {
        font-size: 48px;
        margin-bottom: 10px;
        
        &.el-icon-loading {
          animation: rotating 2s linear infinite;
        }
      }
      
      span {
        margin-top: 8px;
      }
    }
  }
  
  .image-description {
    margin-top: 10px;
    height: 60px;
    width: 600px;
    flex-shrink: 0;
    
    .description-text {
      width: 100%;
      height: 100%;
      font-size: 14px;
      color: #606266;
      line-height: 1.5;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      word-break: break-word;
      text-align: left;
    }
  }
}

.image-preview-dialog {
  .preview-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
    
    .preview-img {
      max-width: 100%;
      max-height: 80vh;
      object-fit: contain;
    }
  }
  
  .preview-nav {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
    margin-top: 20px;
    
    .preview-counter {
      font-size: 16px;
      color: #606266;
      min-width: 80px;
      text-align: center;
    }
  }
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .carousel-container {
    width: 500px;
    
    .image-wrapper {
      width: 500px;
      height: 333px;
      
      .product-img {
        max-width: 500px;
        max-height: 333px;
      }
    }
    
    .image-description {
      width: 500px;
    }
    
    .single-image-wrapper {
      width: 500px;
    }
    
    ::v-deep .el-carousel {
      .el-carousel__container {
        height: 393px; // 333px 图片 + 60px 描述
      }
      
      .el-carousel__item {
        .carousel-item-wrapper {
          width: 500px;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .carousel-container {
    width: 100%;
    max-width: 400px;
    
    .image-wrapper {
      width: 100%;
      max-width: 400px;
      height: 300px;
      
      .product-img {
        max-width: 400px;
        max-height: 300px;
      }
    }
    
    .image-description {
      width: 100%;
      max-width: 400px;
    }
    
    .single-image-wrapper {
      width: 100%;
      max-width: 400px;
    }
    
    ::v-deep .el-carousel {
      .el-carousel__container {
        height: 360px; // 300px 图片 + 60px 描述
      }
      
      .el-carousel__item {
        .carousel-item-wrapper {
          width: 100%;
          max-width: 400px;
        }
      }
    }
  }
}
</style>

