<template>
  <div class="product-page">
    <div class="product-container">
      <!-- 左侧菜单 -->
      <div class="menu-container">
        <el-menu
          :default-active="activeType"
          :default-openeds="defaultOpenedMenus"
          class="product-menu"
          @select="handleMenuSelect"
        >
          <template v-for="type in productTypes">
            <!-- 如果有子类型，使用 el-submenu (Element UI Vue 2) -->
            <el-submenu
              v-if="type.children && type.children.length > 0"
              :key="`submenu-${type.value}`"
              :index="`parent-${type.value}`"
            >
              <template slot="title">
                <span>{{ type.label }}</span>
              </template>
              <!-- 子类型菜单项 -->
              <el-menu-item
                v-for="child in type.children"
                :key="child.value"
                :index="child.value"
              >
                {{ child.label }}
              </el-menu-item>
            </el-submenu>
            <!-- 如果没有子类型，使用 el-menu-item -->
            <el-menu-item
              v-else
              :key="`item-${type.value}`"
              :index="type.value"
            >
              {{ type.label }}
            </el-menu-item>
          </template>
        </el-menu>
      </div>

      <!-- 右侧内容区 -->
      <div class="content-container">
        <div class="search-bar">
          <el-input
            style="width: 400px"
            placeholder="请输入中文名称"
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
          ></el-input>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </div>

        <el-table
          :data="tableData"
          v-loading="loading"
          stripe
          style="width: 100%; margin-bottom: 20px"
        >
          <!-- 重组兔单克隆抗体的表格列 -->
          <template v-if="isResearchTestReagent">
            <el-table-column prop="产品货号" label="货号">
              <template v-slot="{ row }">
                <el-link
                  type="primary"
                  :underline="false"
                  @click="handleDetail(row)"
                  style="cursor: pointer"
                >
                  {{ row['产品货号'] }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="产品名称" label="名称">
              <template v-slot="{ row }">
                <el-link
                  type="primary"
                  :underline="false"
                  @click="handleDetail(row)"
                  style="cursor: pointer"
                >
                  {{ row['产品名称'] }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="推荐应用" label="应用"></el-table-column>
            <el-table-column prop="反应种属" label="种属"></el-table-column>
            <el-table-column prop="基因名称" label="基因名称"></el-table-column>
            <el-table-column label="操作">
              <template v-slot="{ row }">
                <el-link
                  type="primary"
                  :underline="false"
                  @click="handleDetail(row)"
                >
                  查看详情
                </el-link>
              </template>
            </el-table-column>
          </template>

          <!-- 其他类型的表格列 -->
          <template v-else>
            <el-table-column prop="货号" label="货号">
              <template v-slot="{ row }">
                <el-link
                  type="primary"
                  :underline="false"
                  @click="handleDetail(row)"
                  style="cursor: pointer"
                >
                  {{ row['货号'] }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="中文名称" label="中文名称">
              <template v-slot="{ row }">
                <el-link
                  type="primary"
                  :underline="false"
                  @click="handleDetail(row)"
                  style="cursor: pointer"
                >
                  {{ row['中文名称'] }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="规格" label="规格"></el-table-column>
            <el-table-column prop="价格" label="价格"></el-table-column>
          </template>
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
    </div>
    <router-view></router-view>
  </div>
</template>

<script>
import { getProductList, getProductTypes } from '@/api/product'

export default {
  data() {
    return {
      productTypes: [], // 产品类型列表
      tableData: [], // 从 API 获取的数据
      currentPage: 1,
      pageSize: 10,
      searchKeyword: '', // 搜索关键词
      total: 0, // 从 API 返回的 pagination.total 获取
      activeType: '', // 当前选中的产品类型 value
      loading: false // 加载状态
    }
  },
  computed: {
    totalForDisplay() {
      // 显示的总条数从 API 返回的 total 获取
      return this.total
    },
    // 判断是否是重组兔单克隆抗体类型
    isResearchTestReagent() {
      return this.activeType === 'research_test_reagent'
    },
    // 默认展开的菜单（所有有子类型的菜单）
    defaultOpenedMenus() {
      return this.productTypes
        .filter((type) => type.children && type.children.length > 0)
        .map((type) => `parent-${type.value}`)
    }
  },
  watch: {
    activeType(newType) {
      if (newType) {
        this.searchKeyword = ''
        this.currentPage = 1
        this.fetchProducts()
      }
    }
  },
  created() {
    this.fetchProductTypes()
  },
  methods: {
    // 获取产品类型列表
    async fetchProductTypes() {
      try {
        const response = await getProductTypes()
        if (response.data.success && response.data.data) {
          // 过滤掉 other 类型，并处理类型列表
          this.productTypes =
            response.data.data.types?.filter(
              (type) => type.value !== 'other'
            ) || []

          // 设置默认选中的类型（优先选择第一个有子类型的第一个子类型，否则选择第一个类型）
          if (this.productTypes.length > 0) {
            const firstType = this.productTypes[0]
            if (firstType.children && firstType.children.length > 0) {
              this.activeType = firstType.children[0].value
            } else {
              this.activeType = firstType.value
            }
          }
        }
      } catch (error) {
        console.error('获取产品类型列表错误:', error)
        this.$message.error('获取产品类型列表失败')
      }
    },
    // 菜单选择处理
    handleMenuSelect(typeValue) {
      this.activeType = typeValue
    },
    // 根据类型值查找对应的类型对象
    findTypeByValue(value) {
      for (const type of this.productTypes) {
        if (type.value === value) {
          return type
        }
        if (type.children) {
          const child = type.children.find((c) => c.value === value)
          if (child) {
            return { ...type, isChild: true, childType: child }
          }
        }
      }
      return null
    },
    // 将 API 返回的数据映射到表格需要的字段名
    mapProductData(products) {
      if (this.isResearchTestReagent) {
        // 重组兔单克隆抗体：需要映射 details 中的字段
        return products.map((product) => ({
          产品货号: product.productNo || '',
          产品名称: product.cnName || '',
          推荐应用:
            (product.details && product.details.recommendedApplication) || '',
          反应种属: (product.details && product.details.reactiveSpecies) || '',
          基因名称: (product.details && product.details.geneName) || '',
          // 保留原始数据用于详情页
          _original: product
        }))
      } else {
        // 其他类型（ELISA试剂盒、酪酰胺多色荧光染色试剂盒等）
        return products.map((product) => ({
          货号: product.productNo || '',
          中文名称: product.cnName || '',
          规格: product.productSpec || '',
          价格: product.price || '',
          // 保留原始数据
          _original: product
        }))
      }
    },
    // 获取父类型的所有子类型值
    getChildTypes(parentTypeValue) {
      const parentType = this.productTypes.find(
        (type) => type.value === parentTypeValue
      )
      if (parentType && parentType.children && parentType.children.length > 0) {
        return parentType.children.map((child) => child.value)
      }
      return []
    },
    // 调用 API 获取产品列表
    async fetchProducts() {
      if (!this.activeType) return

      this.loading = true
      try {
        const params = {
          type: this.activeType,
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
          this.tableData = this.mapProductData(products)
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
      const productNo =
        row['产品货号'] ||
        row['货号'] ||
        (row._original && row._original.productNo)
      if (productNo) {
        this.$router.push({
          name: 'ProductDetail',
          params: {
            name: productNo
          }
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.product-page {
  padding: 20px;
}

.product-container {
  display: flex;
  gap: 20px;
  min-height: 600px;
}

.menu-container {
  width: 270px;
  flex-shrink: 0;
  border-right: 1px solid #e4e7ed;
  background-color: #fff;
}

.product-menu {
  border-right: none;
  height: 100%;
}

.content-container {
  flex: 1;
  min-width: 0;
}

.search-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}

// 响应式设计
@media (max-width: 768px) {
  .product-container {
    flex-direction: column;
  }

  .menu-container {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #e4e7ed;
  }

  .product-menu {
    display: flex;
    overflow-x: auto;
  }
}
</style>
