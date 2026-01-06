import request from './request'

/**
 * 获取产品列表
 * @param {Object} params - 查询参数
 * @param {string} params.type - 产品类型 (elisa_kit, tyramide_tsa_kit, research_test_reagent)
 * @param {number} params.page - 页码
 * @param {number} params.pagesize - 每页数量
 * @param {string} [params.cnName] - 中文名称（搜索关键词）
 * @returns {Promise}
 */
export function getProductList(params) {
  return request.get('/api/product', { params })
}

/**
 * 获取产品详情（通过 ID 或货号）
 * @param {string|number} identifier - 产品 ID（数字）或货号（字符串）
 * @returns {Promise}
 */
export function getProductDetail(identifier) {
  return request.get(`/api/product/${identifier}`)
}

/**
 * 获取产品类型列表
 * @returns {Promise}
 */
export function getProductTypes() {
  return request.get('/api/product/types')
}
