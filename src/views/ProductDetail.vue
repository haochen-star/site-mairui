<template>
  <el-card class="detail-container" v-loading="loading">
    <div v-if="!loading && product">
      <h1 class="product-title">
        {{ product['产品名称'] || product['中文名称'] || '产品详情' }}
      </h1>
      <!-- 产品图片 -->
      <ProductImageGallery :original-product="originalProduct" />

      <el-tabs>
        <el-tab-pane label="产品说明">
          <div class="table-container">
            <table ref="pdfContent" style="margin-top: 20px">
              <tr
                v-for="(value, key, index) in product"
                :key="key"
                :class="{ 'zebra-stripe': index % 2 !== 0 }"
              >
                <td>{{ key }}:</td>
                <td>{{ formatValue(value) }}</td>
              </tr>
            </table>
          </div>
          <div style="margin-top: 10px">
            <el-button type="primary" @click="generatePdf" :loading="isLoading"
              >下载说明书</el-button
            >
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-else-if="!loading && !product" class="error-message">
      <el-empty description="未找到产品信息"></el-empty>
    </div>
  </el-card>
</template>

<script>
import { getProductDetail } from '@/api/product'
import { generateProductPdf } from '@/utils/pdfGenerator'
import ProductImageGallery from '@/components/ProductImageGallery.vue'

export default {
  components: {
    ProductImageGallery
  },
  data() {
    return {
      product: null,
      originalProduct: null, // 保存原始 API 返回的数据，用于获取 details.imgDesc
      isLoading: false, // 控制 PDF 生成加载状态
      loading: false, // 控制数据加载状态
      error: null
    }
  },
  created() {
    this.fetchProductDetail()
  },
  watch: {
    // 监听路由变化，当货号改变时重新获取数据
    '$route.params.name'() {
      this.fetchProductDetail()
    }
  },
  methods: {
    /**
     * 从 API 获取产品详情
     */
    async fetchProductDetail() {
      const productNo = this.$route.params.name
      if (!productNo) {
        this.$message.error('产品货号不能为空')
        return
      }

      this.loading = true
      this.error = null
      this.product = null

      try {
        const response = await getProductDetail(productNo)

        if (response.data.success && response.data.data.product) {
          const apiProduct = response.data.data.product
          // 保存原始数据，用于获取 details.imgDesc
          this.originalProduct = apiProduct
          // 将 API 返回的数据格式转换为详情页需要的格式
          this.product = this.mapProductData(apiProduct)
        } else {
          this.error = response.data.message || '获取产品信息失败'
          this.$message.error(this.error)
        }
      } catch (error) {
        console.error('获取产品详情错误:', error)
        this.error =
          error.response?.data?.message || '获取产品信息失败，请稍后重试'
        this.$message.error(this.error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 将 API 返回的产品数据映射为详情页需要的格式
     */
    mapProductData(apiProduct) {
      const mapped = {}

      // 基本信息
      if (apiProduct.productNo) {
        mapped['产品货号'] = apiProduct.productNo
        mapped['货号'] = apiProduct.productNo
      }

      if (apiProduct.cnName) {
        mapped['产品名称'] = apiProduct.cnName
        mapped['中文名称'] = apiProduct.cnName
      }

      if (apiProduct.productSpec) {
        mapped['规格'] = apiProduct.productSpec
      }

      if (apiProduct.price) {
        mapped['价格'] = apiProduct.price
      }

      if (apiProduct.type) {
        mapped['产品类型'] = this.getProductTypeName(apiProduct.type)
      }

      // 如果是重组兔单克隆抗体，需要展开 details 对象
      if (apiProduct.details && typeof apiProduct.details === 'object') {
        const details = apiProduct.details

        // 映射 details 中的字段
        const detailMapping = {
          productName: '产品名称',
          category: '二级分类',
          categoryPath: '分类路径',
          geneName: '基因名称',
          proteinName: '蛋白名称',
          recommendedApplication: '推荐应用',
          reactiveSpecies: '反应种属',
          concentration: '浓度',
          storageBuffer: '存储缓冲液',
          humanGeneId: 'Human Gene ID',
          humanGeneLink: 'Human Gene Link',
          humanSwissprotNo: 'Human Swissprot No.',
          humanSwissprotLink: 'Human Swissprot Link',
          mouseGeneId: 'Mouse Gene ID',
          mouseGeneLink: 'Mouse Gene Link',
          mouseSwissprotNo: 'Mouse Swissprot No.',
          mouseSwissprotLink: 'Mouse Swissprot Link',
          ratGeneId: 'Rat Gene ID',
          ratGeneLink: 'Rat Gene Link',
          ratSwissprotNo: 'Rat Swissprot No.',
          ratSwissprotLink: 'Rat Swissprot Link',
          immunogen: '免疫原',
          specificity: '特异性',
          dilution: '稀释度',
          referenceMolecularWeight: '参考分子量',
          storageCondition: '运输及保存条件',
          host: '宿主',
          cellLocalization: '细胞定位',
          function: '功能',
          stockStatus: '期货',
          purification: '纯化',
          tags: '标记',
          background: '背景介绍',
          tissueExpression: '组织表达'
        }

        // 将 details 中的字段添加到映射对象中
        Object.keys(detailMapping).forEach((key) => {
          if (
            details[key] !== undefined &&
            details[key] !== null &&
            details[key] !== ''
          ) {
            mapped[detailMapping[key]] = details[key]
          }
        })
      }

      return mapped
    },

    /**
     * 获取产品类型的中文名称
     */
    getProductTypeName(type) {
      const typeMap = {
        elisa_kit: 'ELISA试剂盒',
        tyramide_tsa_kit: '酪酰胺多色荧光染色试剂盒',
        research_test_reagent: '重组兔单克隆抗体',
        other: '其他'
      }
      return typeMap[type] || type
    },

    /**
     * 格式化显示值
     */
    formatValue(value) {
      if (value === null || value === undefined) {
        return '-'
      }
      if (typeof value === 'object') {
        return JSON.stringify(value)
      }
      return value
    },

    /**
     * 生成 PDF
     */
    async generatePdf() {
      if (this.isLoading) return

      if (!this.product) {
        this.$message.warning('产品信息不存在，无法生成 PDF')
        return
      }

      this.isLoading = true
      try {
        const pdfContent = this.$refs.pdfContent
        if (!pdfContent) {
          throw new Error('PDF 内容元素不存在')
        }

        // 获取产品货号
        const productNo =
          this.product['产品货号'] || this.product['货号'] || '产品'

        // 加载 logo 路径
        const logoPath = require('@/assets/logo.png')
        const qrcodePath = require('@/assets/qrcode.png')
        // 调用 PDF 生成工具
        await generateProductPdf(pdfContent, productNo, logoPath, qrcodePath)

        this.$message.success('PDF 下载成功')
      } catch (error) {
        console.error('生成PDF时出错:', error)
        this.$message.error('生成 PDF 失败，请稍后重试')
      } finally {
        this.isLoading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.detail-container {
  text-align: center;
  padding: 0 300px;
  min-height: 400px;

  .table-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px auto;
    }
  }

  .zebra-stripe {
    background-color: #f5f5f5;
  }

  td,
  th {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;

    &:first-child {
      font-weight: bold;
      width: 200px;
    }
  }

  tr:nth-child(even) {
    background-color: #f2f2f2;
  }

  .product-title {
    margin-bottom: 20px;
    font-size: 24px;
    color: #333;
  }

  .error-message {
    padding: 40px 0;
    text-align: center;
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .detail-container {
    padding: 0 100px;
  }
}

@media (max-width: 768px) {
  .detail-container {
    padding: 0 20px;
  }
}
</style>
