import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

/**
 * 加载图片并返回 base64 数据
 * @param {string} imagePath - 图片路径
 * @returns {Promise<string>} base64 图片数据
 */
function loadImage(imagePath) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      // 将图片转换为 base64
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => {
      // 如果加载失败，返回空字符串
      resolve('')
    }
    img.src = imagePath
  })
}

/**
 * 将文字渲染到 canvas 并返回 base64 图片数据
 * @param {string} text - 要渲染的文字
 * @param {number} fontSize - 字体大小
 * @param {string} fontFamily - 字体族
 * @param {string} fontStyle - 字体样式（normal, bold, italic）
 * @param {number} scale - 缩放比例，用于提高清晰度
 * @param {string} color - 文字颜色，默认为黑色
 * @returns {string} base64 图片数据
 */
function renderTextToImage(
  text,
  fontSize = 16,
  fontFamily = 'Arial, sans-serif',
  fontStyle = 'bold',
  scale = 3,
  color = '#000000'
) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  // 使用高分辨率渲染以提高清晰度
  const scaledFontSize = fontSize * scale

  // 设置字体
  ctx.font = `${fontStyle} ${scaledFontSize}px ${fontFamily}`

  // 测量文字宽度
  const textMetrics = ctx.measureText(text)
  const textWidth = textMetrics.width
  const textHeight = scaledFontSize * 1.2 // 估算高度

  // 设置 canvas 尺寸（使用高分辨率，留出边距）
  const padding = 20 * scale
  canvas.width = textWidth + padding
  canvas.height = textHeight + padding

  // 重新设置字体和样式（在高分辨率 canvas 上）
  ctx.font = `${fontStyle} ${scaledFontSize}px ${fontFamily}`
  ctx.fillStyle = color
  ctx.textBaseline = 'top'

  // 启用文字平滑渲染
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // 绘制文字（居中在 padding 内）
  ctx.fillText(text, padding / 2, padding / 2)

  return canvas.toDataURL('image/png')
}

/**
 * 在 PDF 中添加公司 header（logo 和公司名称）
 * @param {jsPDF} pdf - jsPDF 实例
 * @param {string} logoData - logo 的 base64 数据
 * @param {number} pdfWidth - PDF 宽度
 * @param {string} qrcodeData - 二维码的 base64 数据（可选）
 */
function addCompanyHeader(pdf, logoData, pdfWidth, qrcodeData = '') {
  const headerHeight = 50 // 增加 header 高度以容纳垂直布局
  // logo 原始尺寸：238 * 50 像素，宽高比约为 4.76:1
  const logoHeight = 12 // 稍微减小 logo 高度
  const logoWidth = logoHeight * (238 / 50) // 根据宽高比计算宽度，约 57.1mm
  const logoX = 20
  const logoY = 8

  // 添加 logo（如果加载成功）
  if (logoData) {
    try {
      pdf.addImage(logoData, 'PNG', logoX, logoY, logoWidth, logoHeight)
    } catch (error) {
      console.warn('添加 logo 失败:', error)
    }
  }

  // 添加二维码（如果提供，放在 logo 右侧，靠右对齐）
  if (qrcodeData) {
    try {
      // 二维码是 200 * 200 像素的正方形，高度和 logo 高度保持一致
      const qrcodeSize = logoHeight // 二维码尺寸（正方形）
      const qrcodeX = pdfWidth - 20 - qrcodeSize // 靠右对齐，右边距 20mm
      pdf.addImage(qrcodeData, 'PNG', qrcodeX, logoY, qrcodeSize, qrcodeSize)
    } catch (error) {
      console.warn('添加二维码失败:', error)
    }
  }

  // 将公司名称渲染为图片（解决中文乱码问题）
  const companyName = '合肥迈锐生物科技有限公司'
  const companyNameImage = renderTextToImage(
    companyName,
    14, // 保持原来的字号
    'Arial, "Microsoft YaHei", "微软雅黑", sans-serif',
    'bold',
    3, // scale
    '#40909d' // 标题颜色
  )

  // 添加公司名称图片（放在 logo 下方，居中显示）
  try {
    const nameImgProps = pdf.getImageProperties(companyNameImage)
    const nameHeight = 18 // 固定高度（随字号调整）
    const nameWidth = (nameImgProps.width * nameHeight) / nameImgProps.height
    // 公司名称放在 logo 下方，水平居中
    const nameY = logoY + logoHeight + 5 // logo 下方 5mm 间距
    const nameX = (pdfWidth - nameWidth) / 2 // 水平居中
    pdf.addImage(companyNameImage, 'PNG', nameX, nameY, nameWidth, nameHeight)
  } catch (error) {
    console.warn('添加公司名称失败:', error)
  }

  // 添加分隔线
  pdf.setDrawColor(200, 200, 200)
  pdf.line(20, headerHeight, pdfWidth - 20, headerHeight)

  return headerHeight
}

/**
 * 生成产品说明书 PDF
 * @param {HTMLElement} pdfContentElement - 包含产品说明的 DOM 元素
 * @param {string} productNo - 产品货号
 * @param {string} logoPath - logo 图片路径（可选）
 * @param {string} qrcodePath - 二维码图片路径（可选）
 * @returns {Promise<void>}
 */
export async function generateProductPdf(
  pdfContentElement,
  productNo,
  logoPath = null,
  qrcodePath = null
) {
  if (!pdfContentElement) {
    throw new Error('PDF 内容元素不存在')
  }

  // 加载 logo（如果提供了路径）
  let logoData = ''
  if (logoPath) {
    try {
      logoData = await loadImage(logoPath)
    } catch (error) {
      console.warn('加载 logo 失败:', error)
    }
  }

  // 加载二维码（如果提供了路径）
  let qrcodeData = ''
  if (qrcodePath) {
    try {
      qrcodeData = await loadImage(qrcodePath)
    } catch (error) {
      console.warn('加载二维码失败:', error)
    }
  }

  // 创建 PDF 实例
  const pdf = new jsPDF()
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = pdf.internal.pageSize.getHeight()

  // 添加公司 header
  const headerHeight = addCompanyHeader(pdf, logoData, pdfWidth, qrcodeData)

  // 临时放大表格字体以提高可读性
  const originalFontSize = pdfContentElement.style.fontSize
  const tableElement = pdfContentElement.querySelector('table')
  const originalStyles = {}

  if (tableElement) {
    // 保存原始样式
    originalStyles.tableFontSize = tableElement.style.fontSize
    originalStyles.tablePadding = tableElement.style.padding

    // 设置表格样式
    tableElement.style.fontSize = '16px'
    tableElement.style.padding = '8px'

    // 设置单元格样式
    const cells = tableElement.querySelectorAll('td')
    cells.forEach((cell, index) => {
      originalStyles[`cell-${index}`] = {
        fontSize: cell.style.fontSize,
        padding: cell.style.padding
      }
      cell.style.fontSize = '16px'
      cell.style.padding = '12px 8px'
      cell.style.lineHeight = '1.6'
    })
  }

  // 将产品说明内容转换为 canvas（使用更高的 scale 以提高清晰度）
  const canvas = await html2canvas(pdfContentElement, {
    backgroundColor: '#ffffff',
    scale: 3, // 提高清晰度到 3 倍
    useCORS: true,
    logging: false,
    letterRendering: true // 提高文字渲染质量
  })

  // 恢复原始样式
  pdfContentElement.style.fontSize = originalFontSize || ''
  if (tableElement) {
    tableElement.style.fontSize = originalStyles.tableFontSize || ''
    tableElement.style.padding = originalStyles.tablePadding || ''

    const cells = tableElement.querySelectorAll('td')
    cells.forEach((cell, index) => {
      const originalCellStyle = originalStyles[`cell-${index}`]
      if (originalCellStyle) {
        cell.style.fontSize = originalCellStyle.fontSize || ''
        cell.style.padding = originalCellStyle.padding || ''
        cell.style.lineHeight = ''
      }
    })
  }
  const imgData = canvas.toDataURL('image/png')
  const imgProps = pdf.getImageProperties(imgData)

  // 计算内容区域大小（留出顶部 header 空间）
  const contentStartY = headerHeight + 10
  const availableHeight = pdfHeight - contentStartY - 10
  const contentWidth = pdfWidth - 40
  const contentHeight = (imgProps.height * contentWidth) / imgProps.width

  // 如果内容高度超过可用空间，需要分页
  if (contentHeight > availableHeight) {
    // 分页处理
    let yOffset = 0
    let pageNum = 1
    const pageHeight = availableHeight

    while (yOffset < contentHeight) {
      if (pageNum > 1) {
        pdf.addPage()
        // 每页都添加 header
        addCompanyHeader(pdf, logoData, pdfWidth, qrcodeData)
      }

      // 计算当前页要显示的内容区域
      const currentPageHeight = Math.min(pageHeight, contentHeight - yOffset)
      const sourceY = (yOffset / contentHeight) * imgProps.height
      const sourceHeight = (currentPageHeight / contentHeight) * imgProps.height

      // 创建临时 canvas 来裁剪当前页的内容
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = imgProps.width
      tempCanvas.height = sourceHeight
      const tempCtx = tempCanvas.getContext('2d')
      tempCtx.drawImage(
        canvas,
        0,
        sourceY,
        imgProps.width,
        sourceHeight,
        0,
        0,
        imgProps.width,
        sourceHeight
      )

      const pageImgData = tempCanvas.toDataURL('image/png')
      pdf.addImage(
        pageImgData,
        'PNG',
        20,
        contentStartY,
        contentWidth,
        currentPageHeight
      )

      yOffset += pageHeight
      pageNum++
    }
  } else {
    // 内容可以在一页内显示
    pdf.addImage(imgData, 'PNG', 20, contentStartY, contentWidth, contentHeight)
  }

  // 保存 PDF
  const fileName = productNo ? `${productNo}说明书.pdf` : '产品说明书.pdf'
  pdf.save(fileName)
}
