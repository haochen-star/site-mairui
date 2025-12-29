<template>
  <div class="product-page">
      <el-tabs v-model="activeName" tab-position="left">
        <el-tab-pane label="ELISA试剂盒" name="1">
          <div v-if="activeName === '1'">
            <div style="margin-bottom: 20px">
              <el-input
                style="width: 400px"
                placeholder="请输入中文名称"
                v-model="searchKeyword"
              ></el-input>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </div>
            <el-table
              :data="tableData"
              v-loading="loading"
              stripe
              style="width: 100%; margin-bottom: 20px"
            >
              <el-table-column prop="货号" label="货号">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['货号'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="中文名称" label="中文名称">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['中文名称'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="规格" label="规格"> </el-table-column>
              <el-table-column prop="价格" label="价格"> </el-table-column>
            </el-table>
            <div style="text-align: center">
              <el-pagination
                layout="total, prev, pager, next, jumper"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="totalForDisplay"
                @current-change="handlePageChange"
              ></el-pagination>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="酪酰胺多色荧光染色试剂盒抗体目录" name="2">
          <div v-if="activeName === '2'">
            <div style="margin-bottom: 20px">
              <el-input
                style="width: 400px"
                placeholder="请输入中文名称"
                v-model="searchKeyword"
              ></el-input>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </div>
  
            <el-table
              :data="tableData"
              v-loading="loading"
              stripe
              style="width: 100%; margin-bottom: 20px"
            >
              <el-table-column prop="货号" label="货号">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['货号'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="中文名称" label="中文名称">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['中文名称'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="规格" label="规格"> </el-table-column>
              <el-table-column prop="价格" label="价格"> </el-table-column>
            </el-table>
            <div style="text-align: center">
              <el-pagination
                layout="total, prev, pager, next, jumper"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="totalForDisplay"
                @current-change="handlePageChange"
              ></el-pagination>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="科研检测试剂" name="3">
          <div v-if="activeName === '3'">
            <div style="margin-bottom: 20px">
              <el-input
                style="width: 400px"
                placeholder="请输入中文名称"
                v-model="searchKeyword"
              ></el-input>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </div>
            <el-table
              :data="tableData"
              v-loading="loading"
              stripe
              style="width: 100%; margin-bottom: 20px"
            >
              <el-table-column prop="产品货号" label="货号">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['产品货号'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="产品名称" label="名称">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)" style="cursor: pointer;">
                    {{ row['产品名称'] }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column prop="推荐应用" label="应用"></el-table-column>
              <el-table-column prop="反应种属" label="种属"></el-table-column>
              <el-table-column prop="基因名称" label="基因名称"></el-table-column>
              <el-table-column label="操作">
                <template v-slot="{ row }">
                  <el-link type="primary" :underline="false" @click="handleDetail(row)">查看详情</el-link>
                </template>
              </el-table-column>
            </el-table>
            <div style="text-align: center">
              <el-pagination
                layout="total, prev, pager, next, jumper"
                :current-page="currentPage"
                :page-size="pageSize"
                :total="totalForDisplay"
                @current-change="handlePageChange"
              ></el-pagination>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    <router-view></router-view>
  </div>
</template>

<script>
import { getProductList } from '@/api/product'
import axios from 'axios'
import * as XLSX from 'xlsx'
export default {
  data() {
    return {
      tableData: [], // 从 API 获取的数据
      currentPage: 1,
      pageSize: 10,
      searchKeyword: '', // 搜索关键词
      total: 0, // 从 API 返回的 pagination.total 获取
      activeName: '1',
      loading: false // 加载状态
    }
  },
  computed: {
    totalForDisplay() {
      // 显示的总条数从 API 返回的 total 获取
      return this.total
    }
  },
  watch: {
    activeName(newName) {
      if (newName) {
        this.searchKeyword = ''
        this.currentPage = 1
        this.fetchProducts()
      }
    }
  },
  created() {
    this.fetchProducts()
    // this.readFile()
  },
  methods: {
    // 产品类型映射
    getProductType(activeName) {
      const typeMap = {
        '1': 'elisa_kit',
        '2': 'tyramide_tsa_kit',
        '3': 'research_test_reagent'
      }
      return typeMap[activeName] || 'elisa_kit'
    },
    // 将 API 返回的数据映射到表格需要的字段名
    mapProductData(products, activeName) {
      if (activeName === '3') {
        // 科研检测试剂：需要映射 details 中的字段
        return products.map(product => ({
          '产品货号': product.productNo || '',
          '产品名称': product.cnName || '',
          '推荐应用': (product.details && product.details.recommendedApplication) || '',
          '反应种属': (product.details && product.details.reactiveSpecies) || '',
          '基因名称': (product.details && product.details.geneName) || '',
          // 保留原始数据用于详情页
          _original: product
        }))
      } else {
        // ELISA试剂盒和酪酰胺多色荧光染色试剂盒
        return products.map(product => ({
          '货号': product.productNo || '',
          '中文名称': product.cnName || '',
          '规格': product.productSpec || '',
          '价格': product.price || '',
          // 保留原始数据
          _original: product
        }))
      }
    },
    // 调用 API 获取产品列表
    async fetchProducts() {
      this.loading = true
      try {
        const type = this.getProductType(this.activeName)
        const params = {
          type,
          page: this.currentPage,
          pagesize: this.pageSize
        }
        
        // 如果有搜索关键词，添加到参数中
        if (this.searchKeyword.trim()) {
          params.cnName = this.searchKeyword.trim()
        }
        
        const response = await getProductList(params)
        
        if (response.data.success) {
          const { products, pagination } = response.data.data
          // 映射数据字段
          this.tableData = this.mapProductData(products, this.activeName)
          this.total = pagination.total
        } else {
          this.$message.error(response.data.message || '获取产品列表失败')
          this.tableData = []
          this.total = 0
        }
      } catch (error) {
        console.error('获取产品列表错误:', error)
        this.$message.error('获取产品列表失败，请稍后重试')
        this.tableData = []
        this.total = 0
      } finally {
        this.loading = false
      }
    },
    handleSearch() {
      // 搜索时重置到第一页，然后调用 API
      this.currentPage = 1
      this.fetchProducts()
    },
    handlePageChange(newPage) {
      // 分页时保持搜索条件，调用 API
      this.currentPage = newPage
      this.fetchProducts()
    },
    handleDetail(row) {
      // 使用产品货号进行路由跳转
      const productNo = row['产品货号'] || row['货号'] || (row._original && row._original.productNo)
      if (productNo) {
        this.$router.push({
          name: 'ProductDetail',
          params: {
            name: productNo
          }
        })
      }
    },
    async readFile() {
      try {
        // 请求静态资源文件
        const response = await axios.get(
          'http://127.0.0.1:5500/src/assets/products1.xlsx',
          {
            responseType: 'arraybuffer'
          }
        )
        const data = new Uint8Array(response.data)
        const workbook = XLSX.read(data, { type: 'array' })

        // 获取第一个工作表
        const worksheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[worksheetName]

        // 将工作表转换为JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet)

        console.log(jsonData) // 打印解析后的数据
      } catch (error) {
        console.error('读取文件时发生错误:', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.product-page {
  padding: 20px;
}
</style>
