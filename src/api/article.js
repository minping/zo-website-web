import { getApiUrl, API_PATHS, getAuthHeader } from '../config.js'

// 会话失效状态码区间：接口返回 state 在 29400~29410 之间代表登录态已过期
const SESSION_EXPIRED_MIN = 29400
const SESSION_EXPIRED_MAX = 29410

// 会话失效统一处理：清除本地登录态并广播事件（导航栏监听后弹出登录弹窗）
const handleSessionExpired = () => {
  try {
    localStorage.removeItem('authorization_token')
    localStorage.removeItem('adminUser')
  } catch (e) { /* ignore */ }
  window.dispatchEvent(new CustomEvent('session-expired'))
}

// 校验响应是否为会话失效（state/code 落在 29400~29410 区间内）
const isSessionExpired = (res) => {
  if (!res || typeof res !== 'object') return false
  const code = res.state ?? res.code
  if (typeof code !== 'number') return false
  return code >= SESSION_EXPIRED_MIN && code <= SESSION_EXPIRED_MAX
}

// 封装 fetch 请求
// 1. 登录后所有请求在 header 带上 authorization_token
// 2. 只给会带请求体的方法加 Content-Type: application/json：
//    GET/HEAD 一旦带上它就会被浏览器判定为非简单请求，每次都要多发一个 OPTIONS 预检
//    （带上 authorization_token 后请求又变成非简单请求，预检是否频繁取决于后端 Access-Control-Max-Age）
// 3. 返回 state=2940 时视为会话失效：自动清除本地登录态并触发 session-expired 事件
const request = async (path, options = {}) => {
  const url = getApiUrl(path)
  const init = { ...options }
  const method = (options.method || 'GET').toUpperCase()
  const headers = { ...getAuthHeader(), ...(options.headers || {}) }
  if (method !== 'GET' && method !== 'HEAD') {
    headers['Content-Type'] = 'application/json'
  }
  init.headers = headers
  const response = await fetch(url, init)
  const res = await response.json()
  if (isSessionExpired(res)) {
    // handleSessionExpired()
  }
  return res
}

// 文件上传专用请求（FormData 的 Content-Type 由浏览器自动补，这里只带 token）
const uploadRequest = async (path, formData) => {
  const url = getApiUrl(path)
  const response = await fetch(url, {
    method: 'POST',
    headers: getAuthHeader(),
    body: formData
  })
  const res = await response.json()
  if (isSessionExpired(res)) {
    // handleSessionExpired()
  }
  return res
}

// API 接口
export const api = {
  // 获取文章列表（index 端）
  // params 支持 tag（标签 id）、searchValue（关键词）、pageNum（页码）、pageSize（每页条数）
  // 不传参数时取全量，兼容 ArticleDetail 等旧调用
  // 新接口返回扁平数组：data: [{ zo_website_article_id, title, tag_value, tag_text, ... }]
  // 兼容旧结构 { 标签名: [articles...] }
  async getAllArticles(params = {}) {
    const query = new URLSearchParams()
    if (params.tag) query.set('tag', params.tag)
    if (params.searchValue) query.set('searchValue', params.searchValue)
    if (params.pageNum != null) query.set('pageNum', String(params.pageNum))
    if (params.pageSize != null) query.set('pageSize', String(params.pageSize))
    const qs = query.toString()
    const res = await request(qs ? `${API_PATHS.allArticles}?${qs}` : API_PATHS.allArticles)
    const raw = res.data || res
    const normalize = (item, fallbackTag) => ({
      id: item.zo_website_article_id,
      title: item.title,
      content: item.content,
      tagValue: item.tag_value || fallbackTag || '',
      tag: item.tag_text || fallbackTag || '',
      author: item.author_name,
      date: item.publish_time || item.create_time,
      readTime: item.recommend_read_time,
      gradient: item.cover_gradient,
      desc: item.summary,
      status: Number(item.status_value) === 1 ? 'published' : 'draft',
      likes: item.like_count,
      views: item.view_count
    })
    const list = []
    if (Array.isArray(raw)) {
      raw.forEach(item => list.push(normalize(item)))
    } else if (raw && typeof raw === 'object') {
      Object.entries(raw).forEach(([tagName, articles]) => {
        if (Array.isArray(articles)) {
          articles.forEach(item => list.push(normalize(item, tagName)))
        }
      })
    }
    res.data = list
    return res
  },

  // 获取文章总数（index 端，返回 data.count）
  // params 支持 tag（标签 id）、searchValue（关键词），与 getAllArticles 筛选条件保持一致
  async getAllArticleCount(params = {}) {
    const tag = params.tag || ''
    const searchValue = params.searchValue || ''
    return await request(API_PATHS.allArticleCount(tag, searchValue))
  },

  // 获取文章列表（首页）
  async getArticles() {
    const res = await request(API_PATHS.articles)
    // 适配新接口字段
    if (res.data) {
      res.data = res.data.map(item => ({
        id: item.zo_website_article_id,
        title: item.title,
        content: item.content,
        tagValue: item.tag_value,
        tag: item.tag_text,
        author: item.author_name,
        date: item.publish_time,
        readTime: item.recommend_read_time,
        gradient: item.cover_gradient,
        desc: item.summary,
        status: item.status_value === 1 ? 'published' : 'draft',
        likes: item.like_count,
        views: item.view_count
      }))
    }
    return res
  },

  // 获取文章详情
  async getArticleById(id) {
    const res = await request(API_PATHS.articleDetail(id))
    // 适配新接口字段
    if (res.data) {
      res.data = {
        id: res.data.zo_website_article_id,
        title: res.data.title,
        content: res.data.content,
        tagValue: res.data.tag_value,
        tag: res.data.tag_text,
        tagText: res.data.tag_text,
        tagColor: res.data.color,
        author: res.data.author_name,
        createTime: res.data.create_time,
        date: res.data.publish_time,
        readTime: res.data.recommend_read_time,
        gradient: res.data.cover_gradient,
        desc: res.data.summary,
        likes: res.data.like_count,
        views: res.data.view_count,
        statusValue: res.data.status_value,
        statusText: res.data.status_text,
        status: res.data.status_value === 1 ? 'published' : 'draft',
        sortOrder: res.data.sort_order,
        files: res.data.files || ''
      }
    }
    return res
  },

  // 获取推荐文章
  async getRecommendArticles(id) {
    const res = await request(API_PATHS.queryRecommendArticle(id))
    if (res.data) {
      res.data = res.data.slice(0, 6).map(item => ({
        id: item.zo_website_article_id,
        title: item.title,
        tag: item.tag_text,
        tagColor: item.color,
        author: item.author_name,
        date: item.publish_day,
        readTime: item.recommend_read_time,
        gradient: item.cover_gradient,
        desc: item.summary,
        likes: item.like_count,
        views: item.view_count
      }))
    }
    return res
  },

  // 点赞文章
  async likeArticle(id) {
    return await request(API_PATHS.articleLike(id))
  },

  // 浏览文章
  async viewArticle(id) {
    return await request(API_PATHS.viewArticle(id))
  },

  // 获取站点统计数据
  async getSiteStats() {
    const res = await request(API_PATHS.statics)
    if (res.data) {
      res.data = {
        articleCount: res.data.num || 0,
        likeCount: res.data.like_count || 0,
        viewCount: res.data.view_count || 0,
        days: res.data.days || 0
      }
    }
    return res
  },

  // ========== API 标签 ==========

  // 获取 API 标签列表
  async getApiTags() {
    const res = await request(API_PATHS.apiTags)
    if (res.data) {
      res.data = res.data.map(tag => ({
        id: tag.tag_id,
        name: tag.tag_name,
        color: tag.tag_color || tag.color || '#42b883'
      }))
    }
    return res
  },

  // 获取公开 API 标签（前端 ApiPage 筛选用）
  async getPublicApiTags() {
    const res = await request(API_PATHS.publicApiTags)
    if (res.data) {
      res.data = res.data.map(tag => ({
        id: tag.tag_id,
        name: tag.tag_name,
        color: tag.tag_color || '#6366f1'
      }))
    }
    return res
  },

  // 兼容旧调用（标签管理页面使用）
  async getTags() {
    return this.getApiTags()
  },

  // 保存/编辑 API 标签
  async saveApiTag(id, name, color) {
    return await request(API_PATHS.saveApiTag(id, name, color), {
      method: 'POST'
    })
  },

  // 删除 API 标签
  async deleteApiTag(tagId) {
    return await request(API_PATHS.deleteApiTag(tagId))
  },

  // 上传图片
  async uploadImage(file) {
    const formData = new FormData()
    formData.append('file', file)
    return await uploadRequest(API_PATHS.uploadImage, formData)
  },

  // 上传附件
  async uploadAttachment(file) {
    const formData = new FormData()
    formData.append('file', file)
    return await uploadRequest(API_PATHS.uploadAttachment, formData)
  },

  // ========== 文章标签 ==========

  // 获取文章标签列表
  async getArticleTags() {
    const res = await request(API_PATHS.articleTags)
    if (res.data) {
      res.data = res.data.map(tag => ({
        id: tag.tag_id || tag.id,
        name: tag.tag_name || tag.name,
        color: tag.tag_color || tag.color || '#42b883'
      }))
    }
    return res
  },

  // 获取所有文章标签（index 端，供检索用）
  async getIndexArticleTags() {
    const res = await request(API_PATHS.allTags)
    if (res.data) {
      res.data = res.data.map(tag => ({
        name: tag.tag_name || tag.name,
        color: tag.tag_color || tag.color || '#42b883'
      }))
    }
    return res
  },

  // 获取所有标签统计数据
  async getAllTagStatics() {
    const res = await request(API_PATHS.allTagStatics)
    if (res.data) {
      res.data = res.data.map(tag => ({
        id: tag.tag_id || tag.id,
        name: tag.tag_name || tag.name,
        color: tag.tag_color || tag.color || '#42b883',
        articleCount: tag.num ?? tag.article_count ?? tag.articleCount ?? 0,
        viewCount: tag.view_count ?? tag.viewCount ?? 0,
        likeCount: tag.like_count ?? tag.likeCount ?? 0
      }))
    }
    return res
  },

  // 新增/编辑文章标签
  async insertArticleTag(id, name, color) {
    return await request(API_PATHS.insertArticleTag(id || '', name, color), {
      method: 'POST'
    })
  },

  // 删除文章标签
  async deleteArticleTag(tagId) {
    return await request(API_PATHS.deleteArticleTag(tagId))
  },

  // 获取笔记标签列表（传参返参同文章标签）
  async getNoteTags() {
    const res = await request(API_PATHS.noteTags)
    if (res.data) {
      res.data = res.data.map(tag => ({
        id: tag.tag_id || tag.id,
        name: tag.tag_name || tag.name,
        color: tag.tag_color || tag.color || '#42b883'
      }))
    }
    return res
  },

  // 新增/编辑笔记标签
  async insertNoteTag(id, name, color) {
    return await request(API_PATHS.insertNoteTag(id || '', name, color), {
      method: 'POST'
    })
  },

  // 删除笔记标签
  async deleteNoteTag(tagId) {
    return await request(API_PATHS.deleteNoteTag(tagId))
  },




  // ========== 兼容旧方法（已废弃，保留向后兼容） ==========

  // @deprecated 使用 deleteApiTag 替代
  async deleteTag(tagId) {
    return await this.deleteApiTag(tagId)
  },




  // ========== 开放 API 管理 ==========

  // 获取 API 列表
  async getApiList() {
    const res = await request(API_PATHS.openApis)
    if (res.data) {
      res.data = res.data.map(item => ({
        id: item.id || item.api_id || item.zo_website_api_id,
        icon: item.icon || item.img || '',
        author: item.author_name || item.author || '',
        name: item.name,
        description: item.description,
        endpoint: item.endpoint,
        method: item.method || 'GET',
        tagValue: item.tag_value || '',
        tagText: item.tag_text || '',
        tag: item.tag || item.tag_text,
        tagColor: item.tag_color || item.color || '#6366f1',
        isFree: !(item.is_free === 'false' || item.is_free === false),
        price: item.price || 0,
        requestExample: item.request_example || '',
        responseExample: item.response_example || '',
        responseFormat: item.response_format || 'JSON',
        responseTime: item.response_time || 0,
        status: Number(item.status ?? 1),
        inputParams: item.param_list || item.paramList || item.input_params || item.parameters || null,
        stats: {
          calls: item.call_count || 0,
          successRate: item.success_rate || 0,
          avgTime: item.avg_time || 0
        }
      }))
    }
    return res
  },

  // 保存 API（新增/编辑统一）
  async saveApi(data) {
    return await request(API_PATHS.saveApi, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 根据 ID 查询 API
  async queryApiById(id) {
    const res = await request(API_PATHS.queryApiById(id))
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id || item.api_id || item.zo_website_api_id,
        icon: item.icon || item.img || '',
        author: item.author_name || item.author || '',
        name: item.name,
        description: item.description,
        endpoint: item.endpoint,
        method: item.method || 'GET',
        tagValue: item.tag_value || '',
        tagText: item.tag_text || '',
        tag: item.tag || item.tag_text,
        tagColor: item.tag_color || item.color || '#6366f1',
        isFree: !(item.is_free === 'false' || item.is_free === false),
        price: item.price || 0,
        requestExample: item.request_example || '',
        responseExample: item.response_example || '',
        responseFormat: item.response_format || 'JSON',
        responseTime: item.response_time || 0,
        status: Number(item.status ?? 1),
        inputParams: item.param_list || item.paramList || item.input_params || item.parameters || null
      }
    }
    return res
  },

  // 删除 API
  async deleteApi(id) {
    return await request(API_PATHS.deleteApi(id))
  },

  // ========== 前端公开 API（首页/ApiPage/ApiDetail） ==========

  // 公共：映射 API 列表数据
  _mapApiList(data) {
    return data.map(item => {
      const rawTags = item.tags || []
      const mappedTags = rawTags.map(t => ({
        text: t.tag_name || '',
        value: t.tag_id || '',
        color: t.tag_color || '#6366f1'
      }))
      const first = mappedTags[0] || {}
      return {
        id: item.id || item.api_id || item.zo_website_api_id,
        icon: item.icon || item.img || '',
        name: item.name,
        description: item.description,
        endpoint: item.endpoint,
        method: item.method || 'GET',
        tags: mappedTags,
        tag: first.text || '',
        tagColor: first.color || '#6366f1',
        tagValue: first.value || '',
        tagText: first.text || '',
        isFree: !(item.is_free === 'false' || item.is_free === false),
        price: item.price || 0,
        responseTime: item.response_time || 0,
        author: item.author_name || item.author || '',
        stats: {
          calls: item.call_count || 0,
          successRate: item.success_rate || 0,
          avgTime: item.avg_time || 0,
          likes: item.like_count || 0
        }
      }
    })
  },

  // 首页开放 API 列表
  async getHomeApiList() {
    const res = await request(API_PATHS.homeApis)
    if (res.data) res.data = api._mapApiList(res.data)
    return res
  },

  // ApiPage API 列表（支持搜索和标签筛选）
  async getPublicApiList(searchValue = '', tag = '') {
    const res = await request(API_PATHS.publicApis(searchValue, tag))
    if (res.data) res.data = api._mapApiList(res.data)
    return res
  },

  // 获取公开 API 详情
  async getPublicApiDetail(id) {
    const res = await request(API_PATHS.publicApiDetail(id))
    if (res.data) {
      const item = res.data
      const rawTags = item.tags || []
      const mappedTags = rawTags.map(t => ({
        text: t.tag_name || '',
        value: t.tag_id || '',
        color: t.tag_color || '#6366f1'
      }))
      const first = mappedTags[0] || {}
      res.data = {
        id: item.id || item.api_id || item.zo_website_api_id,
        icon: item.icon || item.img || '',
        author: item.author_name || item.author || '',
        name: item.name,
        description: item.description,
        endpoint: item.endpoint,
        method: item.method || 'GET',
        tags: mappedTags,
        tag: first.text || '',
        tagColor: first.color || '#6366f1',
        tagValue: first.value || '',
        tagText: first.text || '',
        isFree: !(item.is_free === 'false' || item.is_free === false),
        price: item.price || 0,
        requestExample: item.request_example || '',
        responseExample: item.response_example || '',
        responseFormat: item.response_format || 'JSON',
        responseTime: item.response_time || 0,
        status: Number(item.status ?? 1),
        inputParams: item.param_list || item.paramList || item.input_params || item.parameters || null,
        stats: {
          calls: item.call_count || 0,
          successRate: item.success_rate || 0,
          avgTime: item.avg_time || 0,
          likes: item.like_count || 0
        }
      }
    }
    return res
  },

  // ========== 后台管理 API ==========

  // 获取所有文章（包含状态）
  async getAdminArticles(searchValue = '', tag = '', status = '') {
    const res = await request(API_PATHS.queryArticleList(searchValue, tag, status))
    // 适配新接口字段
    if (res.data) {
      res.data = res.data.map(item => ({
        id: item.zo_website_article_id,
        title: item.title,
        content: item.content,
        tagValue: item.tag_value,
        tag: item.tag_text,
        author: item.author_name,
        date: item.publish_time,
        createTime: item.create_time,
        readTime: item.recommend_read_time,
        gradient: item.cover_gradient,
        desc: item.summary,
        statusValue: item.status_value,
        statusText: item.status_text,
        status: item.status_value === '1' ? 'published' : 'draft',
        likes: item.like_count,
        views: item.view_count
      }))
    }
    return res
  },

  // 创建文章
  async createArticle(articleData) {
    // 适配新接口格式
    const params = {
      title: articleData.title,
      summary: articleData.desc,
      content: articleData.content,
      authorName: articleData.author,
      tagValue: articleData.tagValue,
      tagText: articleData.tagText,
      coverGradient: articleData.gradient,
      statusValue: articleData.status === 'published' ? 1 : 0,
      statusText: articleData.status === 'published' ? '发布' : '草稿',
      recommendReadTime: articleData.readTime,
      files: articleData.files || ''
    }
    return await request(API_PATHS.insertArticle, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 更新文章（使用新增接口，传入文章id即为更新）
  async updateArticle(articleData) {
    // 适配新接口格式
    const params = {
      id: articleData.id,
      title: articleData.title,
      summary: articleData.desc,
      content: articleData.content,
      authorName: articleData.author,
      tagValue: articleData.tagValue,
      tagText: articleData.tagText,
      coverGradient: articleData.gradient,
      statusValue: articleData.status === 'published' ? 1 : 0,
      statusText: articleData.status === 'published' ? '发布' : '草稿',
      recommendReadTime: articleData.readTime,
      files: articleData.files || ''
    }
    return await request(API_PATHS.insertArticle, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 更新文章状态（发布/下架）
  async updateArticleStatus(id, status) {
    const type = status === 'published' ? 'publish' : 'unpublish'
    return await request(API_PATHS.dealArticle(id, type))
  },

  // 删除文章
  async deleteArticle(id) {
    return await request(API_PATHS.dealArticle(id, 'delete'))
  },

  // 获取文章统计数据（含 days 每日发布统计数据）
  async getArticleStatics() {
    const res = await request(API_PATHS.queryArticleStatics)
    // 适配新接口字段
    if (res.data) {
      res.data = {
        totalArticles: res.data.num || 0,
        publishedArticles: res.data.publish_num || 0,
        draftArticles: res.data.un_publish_num || 0,
        totalViews: res.data.view_count || 0,
        totalLikes: res.data.like_count || 0,
        days: res.data.days || {}
      }
    }
    return res
  },

  // 获取笔记统计数据（month 格式 yyyy-MM）
  // 返回 data: { total 总数, studying 学习中, finish 已完成, monthStudy 本月学习天数, days: [{ day, num }] }
  async getNoteStatics(month) {
    return await request(API_PATHS.queryNoteStatics(month))
  },

  // ========== 个人信息 ==========

  // 获取个人信息
  async getMyInfo() {
    return await request(API_PATHS.queryInfo)
  },

  // 保存个人信息
  async saveInfo(data) {
    return await request(API_PATHS.saveInfo, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 关于页面 - 获取博主信息
  async getAboutMe() {
    return await request(API_PATHS.aboutMe)
  },

  // ========== 项目经历 ==========

  // 保存项目经历（新增/编辑）
  async saveProject(data) {
    return await request(API_PATHS.saveProjectInfo, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 获取项目列表
  async getProjectList() {
    const res = await request(API_PATHS.queryProjectList)
    if (res.data && Array.isArray(res.data)) {
      res.data = res.data.map(item => ({
        id: item.id,
        name: item.name,
        role: item.role,
        description: item.description,
        tech: item.tech || '',
        tags: item.tech ? item.tech.split(',').filter(t => t.trim()) : [],
        image: item.image || '',
        startDate: item.start_time || '',
        endDate: item.end_time || '',
        isCurrent: item.end_time === '至今',
        acceptance: item.finish_status || '',
        userBase: item.user_num || ''
      }))
    } else if (res.data && res.data.rows && Array.isArray(res.data.rows)) {
      // 兼容分页返回格式
      res.data = res.data.rows.map(item => ({
        id: item.id,
        name: item.name,
        role: item.role,
        description: item.description,
        tech: item.tech || '',
        tags: item.tech ? item.tech.split(',').filter(t => t.trim()) : [],
        image: item.image || '',
        startDate: item.start_time || '',
        endDate: item.end_time || '',
        isCurrent: item.end_time === '至今',
        acceptance: item.finish_status || '',
        userBase: item.user_num || ''
      }))
    }
    return res
  },

  // 获取项目详情
  async getProjectDetail(id) {
    const res = await request(API_PATHS.queryProjectInfo(id))
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id,
        name: item.name,
        role: item.role,
        description: item.description,
        tech: item.tech || '',
        tags: item.tech ? item.tech.split(',').filter(t => t.trim()) : [],
        image: item.image || '',
        startDate: item.start_time || '',
        endDate: item.end_time || '',
        isCurrent: item.end_time === '至今',
        acceptance: item.finish_status || '',
        userBase: item.user_num || ''
      }
    }
    return res
  },

  // ========== 产品信息（自研项目） ==========

  // 保存产品信息（新增/编辑）
  async saveProduct(data) {
    return await request(API_PATHS.saveProductInfo, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 获取产品列表
  async getProductList() {
    const res = await request(API_PATHS.queryProductList)
    const parseTags = (tags) => {
      if (typeof tags === 'string') return tags.split(',').map(t => t.trim()).filter(Boolean)
      return tags || []
    }
    if (res.data && Array.isArray(res.data)) {
      res.data = res.data.map(item => ({
        id: item.id,
        name: item.name,
        icon: item.img || '',
        description: item.description,
        demoUrl: item.playUrl || '',
        githubUrl: item.githubUrl || '',
        tags: parseTags(item.tags)
      }))
    } else if (res.data && res.data.rows && Array.isArray(res.data.rows)) {
      // 兼容分页返回格式
      res.data = res.data.rows.map(item => ({
        id: item.id,
        name: item.name,
        icon: item.img || '',
        description: item.description,
        demoUrl: item.playUrl || '',
        githubUrl: item.githubUrl || '',
        tags: parseTags(item.tags)
      }))
    }
    return res
  },

  // ========== 系统设置 ==========

  // 获取系统设置（目前仅用于主题颜色）
  async getSetting() {
    const res = await request(API_PATHS.getSetting)
    if (res.data) {
      res.data = {
        theme: res.data.theme || 'dark'
      }
    }
    return res
  },

  // 切换主题
  async switchTheme(theme) {
    return await request(API_PATHS.switchTheme(theme), { method: 'POST' })
  },

  // 获取产品详情
  async getProductDetail(id) {
    const res = await request(API_PATHS.queryProductInfo(id))
    if (res.data) {
      const item = res.data
      const parseTags = (tags) => {
        if (typeof tags === 'string') return tags.split(',').map(t => t.trim()).filter(Boolean)
        return tags || []
      }
      res.data = {
        id: item.id,
        name: item.name,
        icon: item.img || '',
        description: item.description,
        demoUrl: item.playUrl || '',
        githubUrl: item.githubUrl || '',
        tags: parseTags(item.tags)
      }
    }
    return res
  },

  // ========== 笔记管理 ==========

  // 保存笔记（新增/编辑统一，id 有则传无则不传）
  // 需传 id, name, author, preface, statusValue（0 未发布 / 1 已发布）
  async saveNote(data) {
    return await request(API_PATHS.saveNoteInfo, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 获取笔记列表
  async getNoteList() {
    const res = await request(API_PATHS.queryNoteList)
    const mapItem = (item) => ({
      id: item.id,
      name: item.name,
      author: item.author || item.author_name || '',
      // 笔记标签：后端返回 tag_value(标签 id) / tag_text(标签名)
      tagValue: item.tag_value,
      tagText: item.tag_text ,
      preface: item.preface || '',
      statusValue: Number(item.status_value  ?? 0),
      process: Number(item.process ?? 0),
      createTime: item.created_time || item.createdTime || '',
      updateTime: item.updated_time || item.updatedTime || ''
    })
    if (res.data && Array.isArray(res.data)) {
      res.data = res.data.map(mapItem)
    } else if (res.data && res.data.rows && Array.isArray(res.data.rows)) {
      // 兼容分页返回格式
      res.data = res.data.rows.map(mapItem)
    }
    return res
  },

  // 获取已发布笔记列表（前台展示，GET）
  async getPublishedNotes() {
    const res = await request(API_PATHS.queryNoteListPublished)
    const mapItem = (item) => ({
      id: item.id,
      name: item.name,
      author: item.author || item.author_name || '',
      preface: item.preface || '',
      process: Number(item.process ?? 0),
      chapterNum: Number(item.chapter_num ?? item.chapterNum ?? 0),
      sectionNum: Number(item.section_num ?? item.sectionNum ?? 0),
      createTime: item.created_time || item.createdTime || '',
      updateTime: item.updated_time || item.updatedTime || '',
      // 字数 / 代码行数：用于笔记卡片展示，缺省 0
      text_char_count: Number(item.text_char_count ?? item.textCharCount ?? 0),
      code_line_count: Number(item.code_line_count ?? item.codeLineCount ?? 0)
    })
    if (res.data && Array.isArray(res.data)) {
      res.data = res.data.map(mapItem)
    } else if (res.data && res.data.rows && Array.isArray(res.data.rows)) {
      // 兼容分页返回格式
      res.data = res.data.rows.map(mapItem)
    }
    return res
  },

  // 获取笔记详情（GET 传 id，返回字段与传入一致）
  async getNoteDetail(id) {
    const res = await request(`${API_PATHS.queryNoteInfo}?id=${id}`)
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id,
        name: item.name,
        author: item.author || item.author_name || '',
        // 笔记标签：后端返回 tag_value(标签 id) / tag_text(标签名)
        tagValue: item.tag_value ,
        tagText: item.tag_text,
        preface: item.preface || '',
        statusValue: Number(item.status_value ??  0),
        createTime: item.created_time || item.createdTime || '',
        updateTime: item.updated_time || item.updatedTime || ''
      }
    }
    return res
  },

  // 更新笔记状态（0 未发布 / 1 已发布）
  async updateNoteStatus(id, status) {
    return await request(`${API_PATHS.updateNoteStatus}?id=${id}&status=${status}`)
  },

  // 删除笔记
  async deleteNote(id) {
    return await request(API_PATHS.deleteNoteInfo(id))
  },

  // 查询笔记章节列表（只负责目录结构：title 标题、orders 排序、pid 父级、complete 完成状态）
  // 不返回 content：章节正文统一由 getChapterDetail（/admin/notes/queryChapter）按需拉取
  async getChapterList(noteId) {
    const res = await request(API_PATHS.queryChapterList(noteId))
    const mapItem = (item) => ({
      id: item.id ?? item.chapter_id ?? Date.now(),
      title: item.title || item.name || '',
      orders: Number(item.orders ?? item.order_num ?? item.sort ?? 0),
      pid: item.tree_pid || item.pid || null,
      complete: Number(item.complete ?? item.isComplete ?? 0),
      children: Array.isArray(item.children) ? item.children.map(mapItem) : []
    })
    const list = Array.isArray(res.data) ? res.data : res.data?.rows || []
    res.data = list.map(mapItem).filter(item => item.title)
    return res
  },

  // 查询章节详情（后台，id 为章节 id）
  // 返回 data: { id, title, orders, content(markdown) }
  async getChapterDetail(id) {
    const res = await request(API_PATHS.queryChapterAdmin(id))
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id ?? item.chapter_id ?? '',
        title: item.title || '',
        orders: Number(item.orders ?? 0),
        content: typeof item.content === 'string' ? item.content : ''
      }
    }
    return res
  },

  // 保存章节（新增/编辑统一）
  // 需传 noteId, title, orders, content（编辑时另传 id）
  async saveChapter(data) {
    return await request(API_PATHS.saveChapter, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 删除章节
  async deleteChapter(id) {
    return await request(API_PATHS.deleteChapter(id))
  },

  // 完成章节（标记笔记为完成状态，GET 传 id）
  async completeChapter(id) {
    return await request(API_PATHS.completeChapter(id))
  },

  // ========== 笔记前台只读接口 ==========

  // 获取笔记详情（前台公开，GET 传 id）
  async getPublicNoteDetail(id) {
    const res = await request(API_PATHS.queryNoteDetailPublic(id))
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id,
        name: item.name,
        author: item.author || item.author_name || '',
        preface: item.preface || '',
        createTime: item.created_time || item.createdTime || '',
        updateTime: item.updated_time || item.updatedTime || ''
      }
    }
    return res
  },

  // 查询章节详情（前台公开，id 为章节 id）
  // 返回 data: { id, title, orders, content(markdown) }；正文只走这个接口，列表接口不返回 content
  async getPublicChapterDetail(id) {
    const res = await request(API_PATHS.queryChapterPublic(id))
    if (res.data) {
      const item = res.data
      res.data = {
        id: item.id ?? item.chapter_id ?? '',
        title: item.title || '',
        orders: Number(item.orders ?? 0),
        content: typeof item.content === 'string' ? item.content : ''
      }
    }
    return res
  },

  // 查询小节详情（前台公开，GET /index/notes/queryChapter?id=）
  // 与 getPublicChapterDetail 的区别：这里不做字段裁剪，原样返回后端全部字段
  // data: { id, title, full_title, name 笔记名, author, content, next_review, is_ban, is_like, ... }
  async queryChapterDetail(id) {
    return await request(API_PATHS.queryChapterPublic(id))
  },

  // 查询章节列表（前台公开，只负责目录结构：title 标题、orders 排序、pid 父级、complete 完成状态）
  // 不返回 content：正文统一由 getPublicChapterDetail（queryChapter）按需拉取
  async getPublicChapterList(noteId) {
    const res = await request(API_PATHS.queryChapterListPublic(noteId))
    const mapItem = (item) => ({
      id: item.id ?? item.chapter_id ?? Date.now(),
      title: item.title || item.name || '',
      orders: Number(item.orders ?? item.order_num ?? item.sort ?? 0),
      pid: item.tree_pid || item.pid || null,
      complete: Number(item.complete ?? item.isComplete ?? 0),
      children: Array.isArray(item.children) ? item.children.map(mapItem) : []
    })
    const list = Array.isArray(res.data) ? res.data : res.data?.rows || []
    res.data = list.map(mapItem).filter(item => item.title)
    return res
  },

  // 随机获取一篇笔记中的小节（前台公开，GET）
  // 返回 data: { name 笔记名称, title 小节标题, content 小节内容(markdown) }
  // noteId 为空则全库随机；传入则只在指定笔记内随机
  async getRandomNoteContent(noteId) {
    return await request(API_PATHS.getRandomContent(noteId))
  },

  // 保存学习打卡记录（前台公开，POST）
  // 参数: relationId 小节id, timing 学习时长(秒), relationTypeText/relationTypeValue 关联类型(笔记=2)
  async saveStudyRecord(params) {
    return await request(API_PATHS.saveStudyRecord, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 查询小节的打卡历史（前台公开，GET，relationId 为小节 id）
  // 返回 data: [{ study_time: 'YYYY-MM-DD HH:mm', timing: 秒数 }, ...]（按学习时间倒序）
  async queryStudyRecord(relationId) {
    return await request(API_PATHS.queryStudyRecord(relationId))
  },

  // 查询学习域数据（前台公开，GET）
  // 返回 data: { todayStudyCount 今日已学习, todayNeedStudyCount 今日需复习,
  //              ing 记忆构建, finish 记忆牢固, hard 难标记, easy 易标记 }
  async queryStudyDomain() {
    return await request(API_PATHS.queryStudyDomain)
  },

  // 查询学习域指标对应的列表（前台公开，GET）
  // type 取值: 0 今日已学习 / 1 今日需复习 / 2 记忆构建 / 3 记忆牢固 / 4 难标记 / 5 易标记
  // 返回 data: [{ title 小节标题, next_review 复习时间 }, ...]（也兼容 { list: [...] } 结构）
  async queryStudyDomainNoticeList(type) {
    return await request(API_PATHS.queryStudyDomainNoticeList(type))
  },

  // 查询本周每日学习概况（前台公开，GET /index/study/queryWeekStudy）
  // 返回 data 兼容三种结构：
  // 1. 长度 7 的数组 [{ num }, ...]（按周一~周日顺序）
  // 2. { days: [{ day: 'yyyy-MM-dd' / 'MM-dd' / 下标, num }] }
  // 3. { 'yyyy-MM-dd': num } 日期映射
  async queryWeekStudy() {
    return await request(API_PATHS.queryWeekStudy)
  },

  // 查询思维导图数据（前台公开，GET，接口暂定，按后端实际调整）
  // 返回 data: { title 根节点标题, children: [ '叶子标题' 或 { title, children: [...] } ] }
  // children 项为字符串时视为叶子节点，为对象时可继续嵌套 children
  async queryMindMap() {
    return await request(API_PATHS.queryMindMap)
  },

  // 查询笔记生命线（前台公开，GET，noteId 为笔记 id）
  // 返回 data: { name, startTime, endTime, lineList: [{ lineTime: 'YYYY年MM月DD日', lineMonth, contentList: [{ id, title, complete }] }] }
  async getNoteLine(noteId) {
    return await request(API_PATHS.getNoteLine(noteId))
  },

  // 斩杀知识点（前台公开，POST）
  // 参数: relationId 小节 id, relationTypeText 关联类型文本(笔记), relationTypeValue 关联类型值(2)
  async saveStudyBan(params) {
    return await request(API_PATHS.saveStudyBan, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 重点关注（前台公开，POST）：relationId 小节 id + followType
  // 参数: relationId 小节 id, followType 1 点亮（设为重点关注）/ 0 取消点亮（取消重点关注）
  async saveStudyLike(params) {
    return await request(API_PATHS.saveStudyLike, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 用户注册（前台公开，POST /user/login/register）
  // 参数: name 用户名, phone 手机号, sexText 性别文本（'男' / '女'）, sexValue 性别值（男 1 / 女 0）, password 密码
  async registerUser(params) {
    return await request(API_PATHS.registerUser, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 用户登录（POST，body 传参）
  // 参数: loginName 登录名, password 密码, loginType 固定 'account'
  // 成功返回 data: { user 基础用户信息, authorizationToken 授权token }
  async userLogin(params) {
    return await request(API_PATHS.userLogin, {
      method: 'POST',
      body: JSON.stringify(params)
    })
  },

  // 用户登出（POST，无请求体；token 在 header 中自动携带）
  // 无 data 返回，根据 success 判断登出是否成功
  async userLogout() {
    return await request(API_PATHS.userLogout, {
      method: 'POST'
    })
  },

}

export default api
