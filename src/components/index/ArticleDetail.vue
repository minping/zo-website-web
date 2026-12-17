<template>
  <div class="article-detail">
    <!-- 背景效果 -->
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>

    <!-- 导航栏 -->
    <Navbar activeMenu="文章" @navigate="handleNavigate" />

    <!-- 沉浸式阅读切换按钮 -->
    <button class="immersive-toggle" @click="goImmersive" title="沉浸式阅读">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
      <span class="immersive-label">沉浸阅读</span>
    </button>

    <!-- 文章内容 -->
    <main class="article-main">
      <div class="container">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <span>加载文章中...</span>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p>{{ error }}</p>
          <button class="back-btn" @click="goBack">返回</button>
        </div>

        <article v-else class="article-container">
          <!-- 面包屑 -->
          <nav class="article-breadcrumb" aria-label="面包屑">
            <button type="button" @click="goBackToList">文章</button>
            <span class="breadcrumb-sep">/</span>
            <span class="breadcrumb-current">{{ article.title }}</span>
          </nav>

          <!-- 文章头部 -->
          <header class="article-header">
            <p class="article-eyebrow">JOURNAL / NO. {{ articleNumber }}</p>
            <h1 class="article-title">{{ article.title }}</h1>
            <p class="article-desc">{{ article.desc }}</p>
            <div class="article-info-row">
              <span class="article-date">{{ formatArticleDate(articleDateTime) }}</span>
              <span class="meta-dot">·</span>
              <span class="article-time">{{ formatArticleTime(articleDateTime) }}</span>
              <span class="article-read">{{ article.readTime }} 分钟阅读</span>
              <span class="article-tag" :style="{ '--tag-color': article.tagColor || '#3b82f6' }">
                {{ article.tag }}
              </span>
            </div>
          </header>

          <!-- 文章封面 -->
          <!-- <div v-if="!isImmersiveMode" class="article-cover" :style="{ background: article.gradient }">
            <div class="cover-pattern"></div>
          </div> -->

          <!-- 文章正文 -->
          <div class="article-body" :class="{ 'no-toc': toc.length === 0 }">
            <div class="article-content">
              <template v-for="(segment, index) in contentSegments" :key="index">
                <CodeBlock
                  v-if="segment.type === 'code'"
                  :code="segment.code"
                  :language="segment.language"
                />
                <div v-else v-html="segment.html"></div>
              </template>
            </div>

            <!-- 右侧目录与文章统计 -->
            <aside v-if="toc.length > 0" class="article-toc">
              <p class="section-eyebrow">CONTENTS / 目录</p>
              <nav class="toc-nav">
                <a
                  v-for="item in toc"
                  :key="item.id"
                  :href="'#' + item.id"
                  class="toc-link"
                  :class="{
                    active: activeHeading === item.id,
                    'toc-h2': item.level === 2,
                    'toc-h3': item.level === 3,
                    'toc-h4': item.level === 4,
                    'toc-h5': item.level === 5,
                    'toc-h6': item.level === 6
                  }"
                  @click.prevent="scrollToHeading(item.id)"
                >
                  <span class="toc-text">{{ item.text }}</span>
                </a>
              </nav>
              <div class="toc-stats">
                <span>字数 {{ formattedWordCount }} · 约 {{ article.readTime }} 分钟</span>
              </div>
            </aside>
            
            <!-- 文章推荐侧边栏 -->
            <aside class="article-sidebar">
              <div class="sidebar-section">
                <div class="related-header">
                  <div class="related-heading">
                    <p class="related-eyebrow">RELATED / READING</p>
                    <h3 class="related-title">相关推荐</h3>
                  </div>
                  <span class="related-count">{{ String(visibleRelatedArticles.length).padStart(2, '0') }} ITEMS</span>
                </div>
                <div v-if="visibleRelatedArticles.length > 0" class="related-list">
                  <div
                    v-for="item in visibleRelatedArticles"
                    :key="item.id"
                    class="related-item"
                    @click="goToArticle(item)"
                  >
                    <div class="related-item-content">
                      <h4 class="related-item-title">{{ item.title }}</h4>
                      <div class="related-item-meta">
                        <span>{{ item.date }}</span>
                        <span class="related-views"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> {{ item.views || 0 }}</span>
                      </div>
                    </div>
                    <span class="related-item-arrow" aria-hidden="true">→</span>
                  </div>
                </div>
                <div v-else class="related-empty">
                  <span>暂无相关推荐</span>
                </div>
              </div>
            </aside>
          </div>

          <!-- 文章标签 -->
          <div v-if="attachments.length > 0" class="article-attachments">
            <div class="attachments-header">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
              </svg>
              <span>附件下载 ({{ attachments.length }})</span>
            </div>
            <div class="attachments-list">
              <a
                v-for="(file, index) in attachments"
                :key="file.id || index"
                :href="getDownloadUrl(file)"
                class="attachment-item"
                target="_blank"
                :title="'下载 ' + file.name"
              >
                <div class="attachment-item-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                    <polyline points="13 2 13 9 20 9"/>
                  </svg>
                </div>
                <div class="attachment-item-info">
                  <span class="attachment-item-name">{{ file.name }}</span>
                  <span class="attachment-item-size">{{ formatFileSize(file.size) }}</span>
                </div>
                <div class="attachment-item-download">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </div>
              </a>
            </div>
          </div>

          <!-- 文章标签 -->
          <div class="article-tags">
            <span class="tags-label">标签：</span>
            <a href="#" class="tag-item" :style="{ '--tag-color': article.tagColor || '#3b82f6' }">{{ article.tag }}</a>
          </div>

          <!-- 点赞分享 -->
          <div class="article-actions">
            <button class="action-btn like-btn" :class="{ active: isLiked }" @click="toggleLike">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" :fill="isLiked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              <span>{{ likeCount }}</span>
            </button>
            <div class="share-wrapper">
              <button class="action-btn share-btn" @click="toggleShare">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="18" cy="5" r="3"/>
                  <circle cx="6" cy="12" r="3"/>
                  <circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                <span>分享</span>
              </button>
              <div v-if="showShare" class="share-popup">
                <div class="share-popup-arrow"></div>
                <div class="share-popup-header">分享文章</div>
                <div class="share-popup-body">
                  <input class="share-link-input" :value="shareUrl" readonly @focus="$event.target.select()" />
                  <button class="share-copy-btn" :class="{ copied: copySuccess }" @click="copyShareLink">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                    <span>{{ copySuccess ? '已复制' : '复制链接' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>

    <!-- 回到顶部按钮 -->
    <button 
      class="back-to-top" 
      :class="{ visible: showBackTop }" 
      @click="scrollToTop"
      title="回到顶部"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="12" y1="19" x2="12" y2="5"/>
        <polyline points="5 12 12 5 19 12"/>
      </svg>
    </button>

    <!-- 图片查看器 -->
    <Teleport to="body">
      <div 
        v-if="showImageViewer" 
        class="image-viewer-overlay" 
        @click="closeImageViewer"
        @wheel.prevent="handleImageWheel"
      >
        <button class="image-viewer-close" @click="closeImageViewer">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <div class="image-viewer-toolbar">
          <button class="image-viewer-btn" @click.stop="zoomIn" title="放大">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
          </button>
          <button class="image-viewer-btn" @click.stop="zoomOut" title="缩小">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
          </button>
          <button class="image-viewer-btn" @click.stop="resetZoom" title="原始大小">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
          </button>
        </div>
        <div 
          class="image-viewer-container"
          :style="{
            transform: `scale(${imageScale})`,
            cursor: imageScale > 1 ? 'grab' : 'default'
          }"
        >
          <img :src="currentImageSrc" :alt="currentImageAlt" class="image-viewer-img" />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api } from '../../api/article'
import { API_BASE_URL } from '../../config'
import { marked } from 'marked'
import Navbar from '../component/Navbar.vue'
import CodeBlock from '../component/CodeBlock.vue'
import { useTheme } from '../../composables/useTheme'

// 配置 marked 自定义渲染器
const renderer = new marked.Renderer()

// 给标题添加 ID 用于目录定位
renderer.heading = function({ text, depth }) {
  const id = text.toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-')
  return `<h${depth} id="${id}">${text}</h${depth}>`
}

// 代码块由 CodeBlock.vue 单独渲染，marked 只负责普通 Markdown 片段
marked.use({ renderer })

// 高亮语法扩展：==文本== → <mark class="md-highlight">
const highlightExtension = {
  name: 'highlight',
  level: 'inline',
  start(src) {
    return src.indexOf('==')
  },
  tokenizer(src) {
    const match = /^==([^=\n]+)==/.exec(src)
    if (match) {
      const token = {
        type: 'highlight',
        raw: match[0],
        text: match[1],
        tokens: []
      }
      // 内部文本继续按行内语法解析（支持加粗、链接等嵌套）
      const childTokens = this.lexer.inlineTokens(token.text, token.tokens)
      if (childTokens) token.tokens = childTokens
      return token
    }
  },
  renderer(token) {
    return `<mark class="md-highlight">${this.parser.parseInline(token.tokens)}</mark>`
  }
}

marked.use({ extensions: [highlightExtension] })

const router = useRouter()
const route = useRoute()
useTheme()

const isLiked = ref(false)
const likeCount = ref(0)
const loading = ref(true)
const error = ref(null)
const activeHeading = ref('')
const relatedArticles = ref([])
const visibleRelatedArticles = computed(() => relatedArticles.value.slice(0, 5))
const showBackTop = ref(false)
const showShare = ref(false)
const copySuccess = ref(false)

// 图片查看器状态
const showImageViewer = ref(false)
const currentImageSrc = ref('')
const currentImageAlt = ref('')
const imageScale = ref(1)

const article = ref({})

// 页眉统计与编号
const siteArticles = ref([])
const siteTags = ref([])
const siteArticleCount = computed(() => siteArticles.value.length)
const siteTagCount = computed(() => siteTags.value.length)

const articleNumber = computed(() => {
  const index = siteArticles.value.findIndex(item => item.id === article.value.id)
  return String(index >= 0 ? index + 1 : 1).padStart(3, '0')
})

// 详情接口可能只有日期，列表接口带完整时间，优先用列表数据补齐
const articleDateTime = computed(() => {
  const matched = siteArticles.value.find(item => item.id === article.value.id)
  return matched?.date || article.value.date || article.value.createTime || ''
})

// 元信息：2026.11.26 · 19:51
const formatArticleDate = (value) => String(value || '').slice(0, 10).replace(/-/g, '.')
const formatArticleTime = (value) => String(value || '').slice(11, 16)

// 正文字数：排除代码块与 Markdown 标记
const wordCount = computed(() => {
  const text = String(article.value.content || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/~~~[\s\S]*?~~~/g, '')
    .replace(/[#>*_`~\[\]]/g, '')
    .replace(/\s/g, '')
  return text.length
})
const formattedWordCount = computed(() => wordCount.value.toLocaleString('zh-CN'))

// 附件列表
const attachments = ref([])

// 文件大小格式化
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '未知大小'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// 获取附件下载地址
const getDownloadUrl = (file) => {
  if (!file.id) return '#'
  return `${API_BASE_URL}/file/download/${file.id}`
}

// 解析附件JSON
const parseAttachments = (filesData) => {
  if (!filesData) return []
  try {
    const parsed = typeof filesData === 'string' ? JSON.parse(filesData) : filesData
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    console.warn('附件数据解析失败:', e)
    return []
  }
}

// 提取目录结构（支持所有级别标题 # 到 ######，忽略代码块内的标题）
const toc = computed(() => {
  if (!article.value.content) return []
  const headings = []
  const lines = article.value.content.split('\n')
  let inCodeBlock = false
  
  for (const line of lines) {
    // 跳过代码块内的内容
    if (line.trim().startsWith('```') || line.trim().startsWith('~~~')) {
      inCodeBlock = !inCodeBlock
      continue
    }
    if (inCodeBlock) continue
    
    const match = line.match(/^(#{1,6})\s+(.+)/)
    
    if (match) {
      const level = match[1].length
      const text = match[2].trim()
      headings.push({
        level,
        text,
        id: text.toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-')
      })
    }
  }
  return headings
})

// 滚动到指定标题
const scrollToHeading = (id) => {
  const element = document.getElementById(id)
  if (element) {
    const offset = 90 // 导航栏偏移量
    const top = element.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

// 监听滚动更新当前目录项
const updateActiveHeading = () => {
  const headings = document.querySelectorAll('.article-content h1, .article-content h2, .article-content h3, .article-content h4, .article-content h5, .article-content h6')
  const scrollY = window.scrollY + 100
  
  for (let i = headings.length - 1; i >= 0; i--) {
    const heading = headings[i]
    if (heading.offsetTop <= scrollY) {
      activeHeading.value = heading.id
      return
    }
  }
  activeHeading.value = ''
}

// 将 Markdown 拆成普通片段与代码块片段，代码块交给 CodeBlock.vue 渲染
const splitArticleContent = (source) => {
  const segments = []
  const lines = String(source || '').split(/\r?\n/)
  let markdownLines = []

  const flushMarkdown = () => {
    if (!markdownLines.length) return
    const html = marked(markdownLines.join('\n'))
    if (html.trim()) segments.push({ type: 'markdown', html })
    markdownLines = []
  }

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    const opening = trimmed.match(/^(`{3,}|~{3,})(.*)$/)
    if (!opening) {
      markdownLines.push(lines[i])
      continue
    }

    flushMarkdown()
    const marker = opening[1][0]
    const minLength = opening[1].length
    const language = opening[2].trim().split(/\s+/)[0] || 'text'
    const codeLines = []
    i++

    while (i < lines.length) {
      const closing = lines[i].trim()
      const isClosing = closing.length >= minLength && [...closing].every((ch) => ch === marker)
      if (isClosing) break
      codeLines.push(lines[i])
      i++
    }

    segments.push({ type: 'code', language, code: codeLines.join('\n') })
  }

  flushMarkdown()
  return segments
}

const contentSegments = computed(() => splitArticleContent(article.value.content))

// 获取文章详情
const fetchArticle = async (id) => {
  try {
    loading.value = true
    error.value = null
    const res = await api.getArticleById(id)
    if (res.success) {
      article.value = res.data
      likeCount.value = res.data.likes || 0
      attachments.value = parseAttachments(res.data.files)
      // 调用浏览接口
      api.viewArticle(id)
      // 获取相关文章
      fetchRelatedArticles(id)
    } else {
      error.value = res.message || '文章不存在'
    }
  } catch (err) {
    error.value = '加载文章失败'
    console.error('获取文章详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 获取推荐文章
const fetchRelatedArticles = async (excludeId) => {
  try {
    const res = await api.getRecommendArticles(excludeId)
    if (res.success) {
      relatedArticles.value = res.data || []
    }
  } catch (err) {
    console.error('获取相关文章失败:', err)
  }
}

// 获取站点文章与标签统计（同时用于生成文章编号）
const fetchSiteStats = async () => {
  try {
    const [articlesRes, tagsRes] = await Promise.all([
      api.getAllArticles(),
      api.getIndexArticleTags()
    ])
    if (articlesRes.success || articlesRes.data) {
      siteArticles.value = articlesRes.data || []
    }
    if (tagsRes.success || tagsRes.data) {
      siteTags.value = tagsRes.data || []
    }
  } catch (err) {
    console.warn('获取站点统计失败:', err)
  }
}

// 跳转到文章详情
const goToArticle = (item) => {
  router.push(`/article/${item.id}`)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goBackToList = () => {
  router.push('/articles')
}

const toggleLike = async () => {
  if (isLiked.value) return
  isLiked.value = true
  likeCount.value += 1
  await api.likeArticle(article.value.id)
}

const goImmersive = () => {
  const id = route.params.id
  router.push(`/article/${id}/immersive`)
}

// 分享相关
const shareUrl = computed(() => window.location.href)

const toggleShare = () => {
  showShare.value = !showShare.value
  copySuccess.value = false
}

const copyShareLink = () => {
  navigator.clipboard.writeText(shareUrl.value).then(() => {
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  })
}

// 图片查看器方法
const handleImageClick = (e) => {
  if (e.target.tagName === 'IMG') {
    currentImageSrc.value = e.target.src
    currentImageAlt.value = e.target.alt || ''
    imageScale.value = 1
    showImageViewer.value = true
  }
}

const closeImageViewer = () => {
  showImageViewer.value = false
  imageScale.value = 1
}

const zoomIn = () => {
  imageScale.value = Math.min(imageScale.value + 0.25, 5)
}

const zoomOut = () => {
  imageScale.value = Math.max(imageScale.value - 0.25, 0.25)
}

const resetZoom = () => {
  imageScale.value = 1
}

const handleImageWheel = (e) => {
  if (e.deltaY < 0) {
    zoomIn()
  } else {
    zoomOut()
  }
}

// ESC 键关闭图片查看器
const handleKeyDown = (e) => {
  if (e.key === 'Escape' && showImageViewer.value) {
    closeImageViewer()
  }
}

// 返回上一次访问的页面
const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

// 处理导航
const handleNavigate = (path) => {
  router.push(path)
}

// 滚动处理
const handleScroll = () => {
  updateActiveHeading()
  showBackTop.value = window.scrollY > 400
}

// 点击页面其他地方关闭分享弹窗
const handleDocumentClick = (e) => {
  if (showShare.value && !e.target.closest('.share-wrapper')) {
    showShare.value = false
  }
}

// 回到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 根据路由参数加载文章
onMounted(() => {
  const articleId = route.params.id
  if (articleId) {
    fetchArticle(articleId)
  }
  fetchSiteStats()
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleKeyDown)

  // 图片点击放大 - 延迟绑定等待文章内容渲染
  setTimeout(() => {
    const content = document.querySelector('.article-content')
    if (content) {
      content.addEventListener('click', handleImageClick)
    }
  }, 800)
})

// 监听路由参数变化，点击推荐文章时重新加载
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchArticle(newId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleKeyDown)

  const content = document.querySelector('.article-content')
  if (content) {
    content.removeEventListener('click', handleImageClick)
  }
})
</script>

<style scoped>
.article-detail {
  position: relative;
  min-height: 100vh;
  padding-bottom: 80px;
}

/* 背景效果（复用首页样式） */

.bg-glow {
  position: fixed;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.3;
  pointer-events: none;
  z-index: 0;
}

.bg-glow-1 {
  top: -200px;
  right: -200px;
  background: var(--accent-primary);
}

.bg-glow-2 {
  bottom: -200px;
  left: -200px;
  background: var(--accent-secondary);
}

/* 加载和错误状态 */
.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 120px 0;
  color: var(--text-muted);
  min-height: 60vh;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid var(--border-color);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state svg {
  color: #ef4444;
  opacity: 0.8;
}

.error-state p {
  font-size: 1.125rem;
}

/* 文章主体 */
.article-main {
  position: relative;
  padding-top: 100px;
  z-index: 1;
}

/* 参考图的阅读宽度：正文 + 右侧目录约 720px */
.article-main .container {
  max-width: 760px;
  padding: 0 20px;
}

.article-container {
  max-width: none;
  margin: 0;
  padding: 0;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 32px;
}

.back-btn:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background: var(--accent-glow);
}

/* 文章头部 */
.article-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 42px;
  font-size: 12px;
  color: var(--text-secondary);
}

.article-breadcrumb button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.article-breadcrumb button:hover {
  color: var(--accent-primary);
}

.breadcrumb-sep {
  opacity: 0.5;
}

.breadcrumb-current {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-header {
  margin-bottom: 48px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--border-color);
}

.article-eyebrow,
.section-eyebrow {
  margin: 0 0 16px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.article-title {
  font-size: 2rem;
  font-weight: 400;
  line-height: 1.35;
  letter-spacing: 0;
  margin: 0 0 16px;
}

.article-desc {
  font-size: 0.95rem;
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0 0 24px;
}

.article-info-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 0.88rem;
}

.meta-dot {
  opacity: 0.55;
}

.article-read {
  margin-left: 8px;
}

.article-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--tag-color);
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 400;
}

/* 文章封面 */
.article-cover {
  height: 400px;
  border-radius: 16px;
  margin-bottom: 40px;
  position: relative;
  overflow: hidden;
}

.cover-pattern {
  position: absolute;
  inset: 0;
  background: 
    linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255,255,255,0.1) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.1) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.1) 75%);
  background-size: 40px 40px;
  background-position: 0 0, 0 20px, 20px -20px, -20px 0px;
}

/* 文章内容：正文 + 右侧目录 */
.article-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px;
  column-gap: 40px;
  row-gap: 48px;
  justify-content: center;
  margin-bottom: 48px;
  min-height: 60vh;
}

.article-body.no-toc {
  grid-template-columns: minmax(0, 1fr);
}

.article-content {
  grid-column: 1;
  grid-row: 1;
}

.article-toc {
  grid-column: 2;
  grid-row: 1;
}

/* 相关推荐放在正文列下方，不占用右侧目录列 */
.article-sidebar {
  grid-column: 1;
  grid-row: 2;
  position: static;
  max-height: none;
  overflow: visible;
  min-width: 0;
}

.sidebar-section {
  padding: 30px 0 0;
  border-top: 1px solid var(--border-color);
  background: transparent;
  border-radius: 0;
}

.related-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.related-heading {
  display: flex;
  align-items: baseline;
  gap: 16px;
  min-width: 0;
}

.related-eyebrow {
  margin: 0;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.8px;
  color: var(--text-muted);
  text-transform: uppercase;
  white-space: nowrap;
}

.related-title {
  margin: 0;
  font-size: 20px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: 1px;
  color: var(--text-primary);
}

.related-count {
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--text-muted);
  white-space: nowrap;
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.related-empty {
  padding: 24px 0;
  border-top: 1px solid var(--border-color);
  color: var(--text-muted);
  font-size: 0.85rem;
  text-align: center;
}

.related-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 24px 18px 0;
  border-top: 1px solid var(--border-color);
  cursor: pointer;
  transition: color 0.2s;
}

.related-item:last-child {
  border-bottom: 1px solid var(--border-color);
}

.related-item-arrow {
  align-self: center;
  margin-left: 4px;
  font-size: 12px;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.related-item:hover .related-item-title,
.related-item:hover .related-item-arrow {
  color: var(--accent-primary);
}

.related-item-content {
  flex: 1;
  min-width: 0;
}

.related-item-title {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.2s;
}

.related-item-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: var(--text-muted);
}

.related-views {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.article-content {
  max-width: 100%;
  width: 100%;
  min-width: 0;
  overflow-wrap: break-word;
  word-break: break-word;
}

.article-content h2 {
  font-size: 1.5rem;
  margin: 40px 0 20px;
  color: var(--text-primary);
}

.article-content p {
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: 20px;
}


.article-content ul {
  padding-left: 24px;
  color: var(--text-secondary);
}

.article-content li {
  margin-bottom: 12px;
  line-height: 1.8;
}

/* Markdown 正文样式 (需要 :deep() 穿透 v-html) */
.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4) {
  color: var(--text-primary);
  font-weight: 700;
  line-height: 1.4;
  margin-top: 40px;
  margin-bottom: 16px;
}

.article-content :deep(h1) {
  font-size: 2rem;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--border-color);
}

.article-content :deep(h2) {
  font-size: 1.2rem;
  margin-top: 36px;
}

.article-content :deep(h3) {
  font-size: 1.25rem;
}

.article-content :deep(h4) {
  font-size: 1.1rem;
  color: var(--text-secondary);
}

.article-content :deep(p) {
  color: var(--text-secondary);
  line-height: 1.9;
  margin-bottom: 20px;
  font-size: 1.05rem;
}


.article-content :deep(ul),
.article-content :deep(ol) {
  padding-left: 24px;
  margin-bottom: 20px;
  color: var(--text-secondary);
}

.article-content :deep(li) {
  margin-bottom: 10px;
  line-height: 1.8;
  position: relative;
}

.article-content :deep(ul li)::marker {
  color: var(--accent-primary);
}

.article-content :deep(ol li)::marker {
  color: var(--accent-primary);
  font-weight: 600;
}

.article-content :deep(blockquote) {
  padding: 20px 24px;
  margin: 28px 0;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.08));
  border-left: 4px solid var(--accent-primary);
  border-radius: 0 12px 12px 0;
  color: var(--text-secondary);
  font-style: italic;
}

.article-content :deep(blockquote p) {
  margin-bottom: 0;
}

.article-content :deep(code) {
  padding: 3px 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.88em;
  color: #f472b6;
  word-break: break-all;
  overflow-wrap: anywhere;
}

.article-content :deep(a) {
  color: var(--accent-primary);
  text-decoration: none;
  border-bottom: 1px dashed var(--accent-primary);
  transition: all 0.2s ease;
}

.article-content :deep(a:hover) {
  border-bottom-style: solid;
  opacity: 0.8;
}

/* ==高亮== 语法：显眼的高亮样式 */
.article-content :deep(mark.md-highlight) {
  background: linear-gradient(180deg, rgba(255, 214, 0, 0.35) 0%, #ffd600 100%);
  color: #5a3d00;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 3px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.article-content :deep(img) {
  width: 100%;
  display: block;
  border-radius: 12px;
  margin: 28px 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  cursor: zoom-in;
  transition: opacity 0.2s;
}

.article-content :deep(img:hover) {
  opacity: 0.9;
}

.article-content :deep(table) {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  margin: 28px 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.article-content :deep(th),
.article-content :deep(td) {
  padding: 14px 18px;
  border: 1px solid var(--border-color);
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 0;
}

.article-content :deep(th) {
  /* 正文块底色就是 --bg-card，表头用次级底色才能区分出层次 */
  background: var(--bg-secondary);
  font-weight: 600;
  color: var(--text-primary);
}

.article-content :deep(tr:hover td) {
  background: rgba(59, 130, 246, 0.05);
}

.article-content :deep(hr) {
  border: none;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--border-color), transparent);
  margin: 40px 0;
}

/* 任务列表样式 */
.article-content :deep(input[type="checkbox"]) {
  margin-right: 8px;
  accent-color: var(--accent-primary);
}

/* 文章目录 */
.article-toc {
  position: sticky;
  top: 100px;
  height: fit-content;
}

.toc-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: calc(100vh - 240px);
  overflow-y: auto;
  scrollbar-width: none;
}

.toc-nav::-webkit-scrollbar {
  display: none;
}

.toc-link {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 0 7px 12px;
  font-size: 0.85rem;
  color: var(--text-secondary);
  text-decoration: none;
  border-left: 2px solid transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
  line-height: 1.4;
}

.toc-link:hover {
  color: var(--accent-primary);
}

.toc-link.active {
  color: var(--accent-primary);
  border-left-color: var(--accent-primary);
  font-weight: 500;
}

.toc-text {
  min-width: 0;
}

.toc-link.toc-h3,
.toc-link.toc-h4,
.toc-link.toc-h5,
.toc-link.toc-h6 {
  padding-left: 28px;
}

.toc-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
  font-size: 0.72rem;
  color: var(--text-muted);
}

/* 文章标签 */
.article-attachments {
  grid-column: 1 / -1;
  padding: 24px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 24px;
}

.attachments-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 1rem;
}

.attachments-header svg {
  color: var(--accent-primary);
}

.attachments-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  text-decoration: none;
  transition: all 0.2s ease;
  cursor: pointer;
}

.attachment-item:hover {
  border-color: var(--accent-primary);
  background: var(--accent-glow);
}

.attachment-item-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: rgba(59, 130, 246, 0.1);
  color: var(--accent-primary);
  flex-shrink: 0;
}

.attachment-item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.attachment-item-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attachment-item-size {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.attachment-item-download {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--text-muted);
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.attachment-item:hover .attachment-item-download {
  color: var(--accent-primary);
  background: rgba(59, 130, 246, 0.1);
}

/* 文章标签 */
.article-tags {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 24px;
}

.tags-label {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.tag-item {
  padding: 6px 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 100px;
  font-size: 0.875rem;
  color: var(--tag-color);
  transition: all 0.3s ease;
}

.tag-item:hover {
  border-color: var(--tag-color);
  background: rgba(255, 255, 255, 0.05);
}

/* 点赞分享 */
.article-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 16px;
  margin-bottom: 80px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 140px;
  padding: 12px 24px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-secondary);
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background: var(--accent-glow);
}

.like-btn.active {
  border-color: #ef4444;
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* 分享弹窗 */
.share-wrapper {
  position: relative;
}

.share-popup {
  position: absolute;
  bottom: calc(100% + 16px);
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 20px;
  width: 340px;
  box-shadow: 
    0 4px 6px rgba(0, 0, 0, 0.04),
    0 12px 40px rgba(0, 0, 0, 0.18);
  z-index: 50;
  animation: shareFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes shareFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(8px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

.share-popup-arrow {
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  background: var(--bg-card);
  border-right: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  rotate: 45deg;
}

.share-popup-header {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-popup-header::before {
  content: '';
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='18' cy='5' r='3'/%3E%3Ccircle cx='6' cy='12' r='3'/%3E%3Ccircle cx='18' cy='19' r='3'/%3E%3Cline x1='8.59' y1='13.51' x2='15.42' y2='17.49'/%3E%3Cline x1='15.41' y1='6.51' x2='8.59' y2='10.49'/%3E%3C/svg%3E") center / contain no-repeat;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='18' cy='5' r='3'/%3E%3Ccircle cx='6' cy='12' r='3'/%3E%3Ccircle cx='18' cy='19' r='3'/%3E%3Cline x1='8.59' y1='13.51' x2='15.42' y2='17.49'/%3E%3Cline x1='15.41' y1='6.51' x2='8.59' y2='10.49'/%3E%3C/svg%3E") center / contain no-repeat;
  opacity: 0.6;
}

.share-popup-body {
  display: flex;
  gap: 8px;
}

.share-link-input {
  flex: 1;
  padding: 9px 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-page);
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-family: 'JetBrains Mono', 'Consolas', monospace;
  outline: none;
  transition: all 0.2s ease;
}

.share-link-input:focus {
  border-color: var(--accent-primary);
  color: var(--text-primary);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.share-copy-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 9px 16px;
  background: var(--accent-primary);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.share-copy-btn:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.share-copy-btn:active {
  transform: translateY(0);
}

.share-copy-btn.copied {
  background: #10b981;
}

.share-copy-btn.copied:hover {
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

/* 相关推荐 */
.related-articles {
  padding-top: 48px;
  border-top: 1px solid var(--border-color);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 32px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 80px;
}

.related-card {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.related-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}

.related-image {
  height: 120px;
}

.related-content {
  padding: 16px;
}

.related-tag {
  font-size: 0.75rem;
  color: var(--accent-primary);
  font-weight: 600;
}

.related-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 8px 0;
  line-height: 1.4;
}

.related-date {
  font-size: 0.8rem;
  color: var(--text-muted);
}

/* ========== 响应式 1100px ========== */
/* 平板竖屏 / 小屏笔记本：保留右侧目录，隐藏正文下方推荐 */
@media (max-width: 1100px) {
  .article-body {
    grid-template-columns: minmax(0, 1fr) 160px;
    justify-content: center;
    column-gap: 32px;
  }

  .article-body.no-toc {
    grid-template-columns: minmax(0, 1fr);
  }

  .article-sidebar {
    display: none;
  }

  .article-container {
    padding: 0 24px;
  }
}

/* ========== 响应式 900px ========== */
/* 平板横屏 / 大屏手机：隐藏 TOC，内容区居中 */
@media (max-width: 900px) {
  .article-body {
    grid-template-columns: 1fr;
    gap: 0;
  }
  
  .article-toc {
    display: none;
  }

  .article-container {
    padding: 0 20px;
  }

  .article-title {
    font-size: 1.75rem;
  }

  .article-desc {
    font-size: 0.92rem;
  }
}

/* ========== 沉浸式阅读按钮 ========== */
.immersive-toggle {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 100;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  cursor: pointer;
  color: var(--text-primary);
  font-size: 14px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.immersive-toggle:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background: var(--accent-glow);
  transform: translateY(-1px);
}

/* ========== 移动端适配 768px ========== */
@media (max-width: 768px) {
  .article-main .container {
    max-width: 100%;
    padding: 0;
  }

  /* 顶部固定导航栏高 64px，额外留出间距，避免遮挡文章标题 */
  .article-main {
    padding-top: 84px;
  }

  .article-container {
    max-width: 100%;
    padding: 0 16px;
  }

  /* === 头部 === */
  .article-breadcrumb {
    margin-bottom: 28px;
    font-size: 11px;
  }

  .article-header {
    margin-bottom: 28px;
    padding-bottom: 24px;
  }

  .article-eyebrow {
    margin-bottom: 12px;
    font-size: 10px;
  }

  .article-title {
    font-size: 1.5rem;
    line-height: 1.4;
  }

  .article-desc {
    font-size: 0.9rem;
    line-height: 1.6;
    margin-top: 10px;
  }

  /* 元信息保持单行，空间不足时横向滚动 */
  .article-info-row {
    flex-wrap: nowrap;
    gap: 8px;
    margin-top: 14px;
    font-size: 0.82rem;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .article-info-row::-webkit-scrollbar {
    display: none;
  }

  .article-info-row > * {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .article-tag {
    padding: 4px 10px;
    font-size: 0.75rem;
  }

  /* === 封面 === */
  .article-cover {
    height: 180px;
    margin-bottom: 20px;
    border-radius: 10px;
  }

  /* === 正文排版 === */
  .article-body {
    gap: 0;
  }

  .article-content {
    max-width: 100%;
    padding: 18px 16px;
  }

  .article-content :deep(h1) {
    font-size: 1.22rem;
    margin: 24px 0 12px;
  }

  .article-content :deep(h2) {
    font-size: 1.06rem;
    margin: 22px 0 10px;
  }

  .article-content :deep(h3) {
    font-size: 0.98rem;
    margin: 18px 0 8px;
  }

  .article-content :deep(p) {
    font-size: 0.86rem;
    line-height: 1.85;
    margin: 12px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }

  .article-content :deep(li) {
    font-size: 0.86rem;
    line-height: 1.8;
    margin: 6px 0;
  }

  .article-content :deep(a) {
    word-break: break-all;
  }

  /* === 引用块 === */
  .article-content :deep(blockquote) {
    padding: 14px 16px;
    margin: 18px 0;
    font-size: 0.83rem;
    border-left-width: 3px;
  }

  /* === 表格 === */
  /* 窄屏改为横向滚动：取消 fixed 布局，让列宽按内容撑开 */
  .article-content :deep(table) {
    display: block;
    width: max-content;
    max-width: 100%;
    table-layout: auto;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
    border-radius: 6px;
    font-size: 0.82rem;
  }

  /* 解除桌面端的等宽截断，否则单元格被压成省略号、滚动也看不到内容 */
  .article-content :deep(th),
  .article-content :deep(td) {
    padding: 8px 12px;
    white-space: nowrap;
    max-width: none;
    overflow: visible;
    text-overflow: clip;
  }

  /* === 图片 === */
  .article-content :deep(img) {
    border-radius: 8px;
    margin: 18px 0;
  }

  /* === 文章标签 === */
  .article-tags {
    flex-wrap: wrap;
    gap: 6px;
    padding: 16px 0;
  }

  .article-tag {
    font-size: 0.8rem;
    padding: 5px 12px;
    border-radius: 14px;
  }

  /* === 附件 === */
  .article-attachments {
    padding: 16px 0;
  }

  .attachment-item {
    padding: 12px 14px;
    border-radius: 8px;
  }

  .attachment-item-name {
    font-size: 0.82rem;
  }

  /* === 操作按钮 === */
  .article-actions {
    gap: 10px;
    margin-bottom: 32px;
  }

  .action-btn {
    min-width: 0;
    flex: 1;
    min-height: 44px;
    padding: 10px 14px;
    font-size: 0.85rem;
    border-radius: 10px;
    justify-content: center;
  }

  /* === 分享弹窗 === */
  .share-popup {
    left: 50%;
    transform: translateX(-50%);
    width: calc(100vw - 32px);
    max-width: 340px;
    padding: 16px;
    border-radius: 12px;
  }

  .share-popup-arrow {
    left: 50%;
    transform: translateX(-50%);
  }

  .share-link-row {
    gap: 8px;
  }

  .share-link-input {
    font-size: 0.78rem;
    padding: 10px 12px;
    border-radius: 8px;
  }

  .share-copy-btn {
    padding: 10px 14px;
    font-size: 0.78rem;
    border-radius: 8px;
    white-space: nowrap;
  }

  @keyframes shareFadeIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(8px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0) scale(1);
    }
  }

  /* === 推荐文章 === */
  .related-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  /* === 回到顶部 === */
  .back-to-top {
    bottom: 20px;
    right: 16px;
    width: 40px;
    height: 40px;
  }

  /* === 返回按钮 === */
  .back-btn {
    margin-bottom: 16px;
    padding: 8px 12px;
    font-size: 0.85rem;
    border-radius: 8px;
  }

  /* === 沉浸式按钮 === */
  .immersive-toggle {
    top: 72px;
    right: 12px;
    padding: 8px 14px;
    font-size: 13px;
    border-radius: 20px;
  }

  .immersive-toggle .immersive-label {
    display: none;
  }

  .immersive-toggle svg {
    width: 18px;
    height: 18px;
  }
}

/* ========== 移动端适配 480px ========== */
@media (max-width: 480px) {
  .article-main .container {
    max-width: 100%;
    padding: 0;
  }

  /* 顶部固定导航栏高 64px，额外留出间距，避免遮挡文章标题 */
  .article-main {
    padding-top: 76px;
  }

  .article-container {
    padding: 0 12px;
  }

  /* === 头部 === */
  .article-breadcrumb {
    margin-bottom: 22px;
    font-size: 10px;
  }

  .article-header {
    margin-bottom: 22px;
    padding-bottom: 20px;
  }

  .article-eyebrow {
    margin-bottom: 10px;
    font-size: 9px;
  }

  .article-title {
    font-size: 1.35rem;
    line-height: 1.42;
  }

  .article-desc {
    font-size: 0.85rem;
    line-height: 1.6;
    margin-top: 8px;
  }

  /* 维持单行显示：进一步压缩间距与字号 */
  .article-info-row {
    gap: 6px;
    margin-top: 12px;
    font-size: 0.76rem;
  }

  .article-tag {
    padding: 3px 8px;
    font-size: 0.72rem;
  }

  /* === 封面 === */
  .article-cover {
    height: 160px;
    margin-bottom: 16px;
    border-radius: 8px;
  }

  /* === 正文排版 === */
  .article-content :deep(h1) {
    font-size: 1.1rem;
    margin: 20px 0 10px;
  }

  .article-content :deep(h2) {
    font-size: 0.97rem;
    margin: 18px 0 8px;
  }

  .article-content :deep(h3) {
    font-size: 0.9rem;
    margin: 16px 0 6px;
  }

  .article-content :deep(p) {
    font-size: 0.82rem;
    line-height: 1.8;
    margin: 10px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }

  .article-content :deep(li) {
    font-size: 0.82rem;
    line-height: 1.75;
  }

  /* === 引用块 === */
  .article-content :deep(blockquote) {
    padding: 12px 14px;
    margin: 16px 0;
    font-size: 0.79rem;
    border-left-width: 3px;
  }

  /* === 表格 === */
  .article-content :deep(table) {
    display: block;
    width: max-content;
    max-width: 100%;
    table-layout: auto;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
    font-size: 0.78rem;
    border-radius: 6px;
  }

  .article-content :deep(th),
  .article-content :deep(td) {
    padding: 6px 10px;
    max-width: none;
    overflow: visible;
    text-overflow: clip;
  }

  /* === 图片 === */
  .article-content :deep(img) {
    border-radius: 6px;
    margin: 14px 0;
  }

  /* === 文章标签 === */
  .article-tags {
    gap: 6px;
    padding: 12px 0;
  }

  .article-tag {
    font-size: 0.75rem;
    padding: 4px 10px;
    border-radius: 12px;
  }

  /* === 附件 === */
  .article-attachments {
    padding: 12px 0;
  }

  .attachment-item {
    padding: 10px 12px;
  }

  .attachment-item-name {
    font-size: 0.78rem;
  }

  /* === 操作按钮 === */
  .article-actions {
    gap: 8px;
    margin-bottom: 24px;
  }

  .action-btn {
    flex: 1;
    min-width: 0;
    min-height: 42px;
    padding: 10px 12px;
    font-size: 0.8rem;
    border-radius: 8px;
  }

  /* === 分享弹窗 === */
  .share-popup {
    width: calc(100vw - 24px);
    max-width: 320px;
    padding: 14px;
  }

  .share-link-input {
    font-size: 0.7rem;
    padding: 8px 10px;
  }

  .share-copy-btn {
    padding: 8px 12px;
    font-size: 0.7rem;
  }

  /* === 推荐文章 === */
  .related-grid {
    gap: 10px;
  }

  /* === 回到顶部 === */
  .back-to-top {
    bottom: 16px;
    right: 12px;
    width: 36px;
    height: 36px;
  }

  /* === 返回按钮 === */
  .back-btn {
    margin-bottom: 14px;
    padding: 7px 10px;
    font-size: 0.8rem;
  }

  /* === 沉浸式按钮 === */
  .immersive-toggle {
    top: 68px;
    right: 8px;
    padding: 7px 10px;
    font-size: 12px;
    border-radius: 18px;
  }
}

.back-to-top {
  position: fixed;
  bottom: 40px;
  right: 40px;
  width: 44px;
  height: 44px;
  border: 1px solid var(--border-color);
  border-radius: 50%;
  background: var(--bg-card);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transform: translateY(10px);
  transition: all 0.3s ease;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.back-to-top:hover {
  color: var(--text-primary);
  border-color: var(--text-muted);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.back-to-top.visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

@media (max-width: 768px) {
  .back-to-top {
    bottom: 24px;
    right: 24px;
    width: 40px;
    height: 40px;
  }
}



/* ========== 图片查看器 ========== */
.image-viewer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease;
}

.image-viewer-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  z-index: 10;
}

.image-viewer-close:hover {
  background: rgba(255, 255, 255, 0.25);
}

.image-viewer-toolbar {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 8px 16px;
  z-index: 10;
  backdrop-filter: blur(10px);
}

.image-viewer-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.image-viewer-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.image-viewer-container {
  max-width: 90vw;
  max-height: 85vh;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.image-viewer-img {
  max-width: 90vw;
  max-height: 85vh;
  object-fit: contain;
  border-radius: 4px;
  user-select: none;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* ========== 图片查看器移动端 ========== */
@media (max-width: 768px) {
  .image-viewer-overlay {
    padding: 0;
  }

  .image-viewer-close {
    top: 12px;
    right: 12px;
    width: 40px;
    height: 40px;
    background: rgba(0, 0, 0, 0.45);
  }

  .image-viewer-toolbar {
    bottom: 24px;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 24px;
  }

  .image-viewer-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
  }

  .image-viewer-container {
    max-width: 96vw;
    max-height: 80vh;
  }

  .image-viewer-img {
    max-width: 96vw;
    max-height: 80vh;
    border-radius: 8px;
  }
}

@media (max-width: 480px) {
  .image-viewer-close {
    top: 10px;
    right: 10px;
    width: 36px;
    height: 36px;
  }

  .image-viewer-close svg {
    width: 18px;
    height: 18px;
  }

  .image-viewer-toolbar {
    bottom: 20px;
    padding: 6px 12px;
    border-radius: 22px;
  }

  .image-viewer-btn {
    width: 36px;
    height: 36px;
  }

  .image-viewer-btn svg {
    width: 16px;
    height: 16px;
  }

  .image-viewer-container {
    max-width: 98vw;
    max-height: 75vh;
  }

  .image-viewer-img {
    max-width: 98vw;
    max-height: 75vh;
    border-radius: 6px;
  }
}
</style>
