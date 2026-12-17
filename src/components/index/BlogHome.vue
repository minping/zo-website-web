<template>
  <div class="blog-home" :class="{ 'reveal-ready': revealReady }">
    <!-- 背景粒子效果 -->
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>
    <!-- 主题背景装饰（随主题切换树木/风车等元素） -->
    <BgScenery />

    <!-- 导航栏 -->
    <Navbar activeMenu="首页" @navigate="handleNavigate" />

    <!-- Hero 区域 -->
    <section class="hero">
      <div class="container">
        <p class="page-eyebrow">WELCOME </p>
        <h1 class="hero-title">
          <span>深入浅出 · 不断学习</span>
          <span>无限进步</span>
        </h1>
        <p class="hero-desc">一个后端开发者的写字的地方。记录踩过的坑、读过的源码，和一点点思考。</p>
        <div class="hero-actions">
          <button type="button" class="hero-link hero-link-active" @click="goToArticles">开始阅读 →</button>
          <a href="https://github.com/minping" target="_blank" class="hero-link">GitHub</a>
          <a href="https://blog.csdn.net/mekings13?type=blog" target="_blank" class="hero-link">CSDN</a>
        </div>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-value">{{ stats.articleCount }}</span>
            <span class="stat-label">文章</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ formattedViewCount }}</span>
            <span class="stat-label">浏览</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ tagStatCount }}</span>
            <span class="stat-label">标签</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.days }}</span>
            <span class="stat-label">DAYS</span>
          </div>
        </div>
      </div>
    </section>


    <!-- 最新文章 -->
    <section v-if="articles.length > 0" class="articles reveal-section">
      <div class="container">
        <div class="section-header">
          <div class="section-heading-text">
            <p class="section-eyebrow">01 / WRITING</p>
            <h2 class="section-title">最新文章</h2>
          </div>
          <a href="#" class="section-more text-more" @click.prevent="goToArticles">查看全部 →</a>
        </div>

        <div class="articles-grid">
          <article
            v-for="article in displayArticles"
            :key="article.id"
            class="article-row"
            :class="{ 'placeholder': article.placeholder }"
            @click="!article.placeholder && goToArticle(article)"
          >
            <p class="article-tag-label">{{ article.tag }}</p>
            <h3 class="article-title">{{ article.title }}</h3>
            <p class="article-desc">{{ article.desc || '' }}</p>
            <div class="article-meta">
              <span>{{ formatArticleDate(article.date) }}</span>
              <span class="meta-dot">·</span>
              <span>{{ formatArticleTime(article.date) }}</span>
              <span class="meta-slash">/</span>
              <span>{{ article.readTime || 0 }} 分钟阅读</span>
              <span class="meta-dot">·</span>
              <span>{{ article.views || 0 }} 阅读</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 精选接口 模块（已隐藏：SHOW_API_SECTION 改回 true 即可恢复展示） -->
    <section v-if="SHOW_API_SECTION" class="api-section reveal-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">精选接口</h2>
          <a href="#" class="more-btn" @click.prevent="goToApis">
            查看更多
          </a>
        </div>
        <!-- 接口卡片网格 -->
        <div v-if="openApis.length" class="api-grid">
          <ApiCard
            v-for="api in openApis"
            :key="api.id"
            :api="api"
            @select="goToApiDetail"
          />
        </div>
        <div v-else class="empty-state">
          暂无接口
        </div>
      </div>
    </section>

    <!-- 精选笔记 模块 -->
    <section class="notes-section reveal-section">
      <div class="container">
        <div class="section-header">
          <div class="section-heading-text">
            <p class="section-eyebrow">02 / NOTEBOOK</p>
            <h2 class="section-title">精选笔记</h2>
          </div>
          <a href="#" class="section-more text-more" @click.prevent="goToNotes">查看全部 →</a>
        </div>
        <!-- 笔记卡片网格（模仿 NotesPage） -->
        <div v-if="featuredNotes.length" class="notes-grid">
          <a
            v-for="note in featuredNotes"
            :key="note.id"
            :href="getNoteHref(note)"
            target="_blank"
            rel="noopener noreferrer"
            class="note-card"
          >
            <!-- 章节统计：固定在卡片左上角 -->
            <div v-if="hasStats(note)" class="card-stats">
              <span class="stats-badge">共计:{{ note.chapterNum }}章{{ note.sectionNum }}节</span>
            </div>
            <div class="card-body">
              <h3 class="note-name">{{ note.name }}</h3>
              <p class="note-preface">{{ note.preface || '暂无简介' }}</p>
              <!-- 单篇字数 / 代码行数：序言下方，右对齐，"/" 拼接 -->
              <div v-if="hasCardStats(note)" class="card-meta">
                <span class="meta-stat" :title="cardStatsTitle(note)">{{ formatCardStats(note) }}</span>
              </div>
            </div>
            <div class="card-progress">
              <div class="progress-track">
                <div class="progress-fill" :style="{ width: clampProcess(note.process) + '%' }"></div>
              </div>
              <span class="progress-text">{{ clampProcess(note.process) }}%</span>
            </div>
            <div class="card-foot">
              <span class="note-author">{{ note.author || '未知作者' }}</span>
              <span class="note-time">{{ formatTime(note.createTime) }}</span>
            </div>
          </a>
        </div>
        <div v-else class="empty-state">
          暂无笔记
        </div>
      </div>
    </section>


    <!-- 技术标签 -->
    <section class="tags reveal-section">
      <div class="container">
        <div class="section-header">
          <div class="section-heading-text">
            <p class="section-eyebrow">03 / TAGS</p>
            <h2 class="section-title">技术标签</h2>
          </div>
          <span class="section-meta">{{ tags.length }} TAGS</span>
        </div>
        <div class="tag-pill-row">
          <span
            v-for="tag in tags"
            :key="tag.id"
            class="tag-pill"
            :style="{ '--tag-color': tag.color }"
          >
            {{ tag.name }}
          </span>
          <span v-if="tags.length === 0 && !loading" class="empty-tags">暂无标签</span>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <Footer />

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
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api/article'
import { getHomeApis } from '../../api/modules'
import Navbar from '../component/Navbar.vue'
import BgScenery from '../component/BgScenery.vue'
import Footer from '../component/Footer.vue'
import ApiCard from '../component/ApiCard.vue'

const router = useRouter()

// 【显示开关】精选接口模块：false 隐藏（不渲染），改回 true 恢复
const SHOW_API_SECTION = false

const articles = ref([])
const openApis = ref([])
const featuredNotes = ref([])
const showBackTop = ref(false)
const loading = ref(true)
const revealReady = ref(false)
const tags = ref([])
const starCanvas = ref(null)
const hoveredTag = ref(null)
const stats = ref({
  articleCount: 0,
  likeCount: 0,
  viewCount: 0,
  days: 0
})

const goToArticle = (article) => {
  router.push(`/article/${article.id}`)
}

const goToArticles = () => {
  router.push('/articles')
}

const handleNavigate = (path) => {
  router.push(path)
}

const goToApis = () => {
  router.push('/apis')
}

const goToApiDetail = (api) => {
  router.push(`/apis/${api.id}`)
}

const goToNotes = () => {
  router.push('/notes')
}

const getNoteHref = (note) =>
  router.resolve({ path: `/notes/${note.id}` }).href

const formatTime = (value) => {
  if (!value) return ''
  return String(value).slice(0, 10)
}

const clampProcess = (v) => {
  const n = Number(v)
  if (Number.isNaN(n)) return 0
  return Math.min(100, Math.max(0, n))
}

// 章节统计是否存在（至少一个字段大于 0 才展示，避免出现 0章0节）
const hasStats = (note) =>
  Number(note.chapterNum ?? 0) > 0 || Number(note.sectionNum ?? 0) > 0

// 千分位格式化：1234567 → 1,234,567；缺省为 0
const formatNumber = (n) => {
  const num = Number(n)
  if (!Number.isFinite(num)) return '0'
  return num.toLocaleString('en-US')
}

// 字数 / 代码行数是否存在（任一字段大于 0 才展示该行）
const hasCardStats = (note) =>
  Number(note.text_char_count ?? 0) > 0 || Number(note.code_line_count ?? 0) > 0

// 拼出 "1,234 字 / 56 行代码"，0 字段自动忽略
const formatCardStats = (note) => {
  const parts = []
  if (Number(note.text_char_count) > 0) parts.push(`${formatNumber(note.text_char_count)} 字`)
  if (Number(note.code_line_count) > 0) parts.push(`${formatNumber(note.code_line_count)} 行代码`)
  return parts.join(' / ')
}

// 鼠标悬停提示，同步隐藏为 0 的字段
const cardStatsTitle = (note) => {
  const parts = []
  if (Number(note.text_char_count) > 0) parts.push('字数')
  if (Number(note.code_line_count) > 0) parts.push('代码行数')
  return parts.join(' / ')
}

// 获取技术标签及统计数据
const fetchTags = async () => {
  try {
    const res = await api.getAllTagStatics()
    if (res.success && res.data.length > 0) {
      // 随机散布：完全随机位置，模拟星图效果
      const margin = 8
      const rangeX = 100 - margin * 2
      const rangeY = 100 - margin * 2

      // 生成随机位置，并做简单碰撞检测防止严重重叠
      const usedPositions = []

      const hasOverlap = (x, y, size) => {
        const minDist = size * 1.2
        for (const pos of usedPositions) {
          const dx = (x - pos.x) * 100
          const dy = (y - pos.y) * 100
          if (Math.sqrt(dx * dx + dy * dy) < minDist + pos.size * 0.8) {
            return true
          }
        }
        return false
      }

      tags.value = res.data.map((tag) => {
        const size = 44 + Math.random() * 32
        let x, y
        let tries = 0
        const maxTries = 30

        do {
          x = margin + Math.random() * rangeX
          y = margin + Math.random() * rangeY
          tries++
        } while (tries < maxTries && hasOverlap(x, y, size))

        usedPositions.push({ x, y, size })

        return {
          ...tag,
          _x: x,
          _y: y,
          _size: size,
          _delay: Math.random() * 4
        }
      })
    } else if (res.success) {
      tags.value = []
    }
  } catch (error) {
    console.error('获取标签失败:', error)
  }
}

// 获取站点统计数据
const fetchStats = async () => {
  try {
    const res = await api.getSiteStats()
    if (res.success) {
      stats.value = res.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 格式化浏览量显示
const formattedViewCount = computed(() => {
  const count = stats.value.viewCount
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K'
  }
  return count.toString()
})

// 格式化点赞数显示
const formattedLikeCount = computed(() => {
  const count = stats.value.likeCount
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K'
  }
  return count.toString()
})

// 首页统计中的标签数：优先用接口字段，其次用已加载标签
const tagStatCount = computed(() => stats.value.tagCount ?? tags.value.length ?? 0)

// 首页文章元信息：2026.11.25 · 14:18 / 5 分钟阅读 · 8 阅读
const formatArticleDate = (value) => String(value || '').slice(0, 10).replace(/-/g, '.')
const formatArticleTime = (value) => String(value || '').slice(11, 16)

// 获取文章列表
const fetchArticles = async () => {
  try {
    loading.value = true
    const res = await api.getArticles()
    if (res.success) {
      articles.value = res.data
    }
  } catch (error) {
    console.error('获取文章列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 确保显示 8 个槽位（2行4列）
const displayArticles = computed(() => {
  if (articles.value.length === 0) return []
  const result = [...articles.value]
  // 补齐到 8 个
  while (result.length < 8) {
    result.push({ id: `placeholder-${result.length}`, placeholder: true })
  }
  return result.slice(0, 8)
})

const handleScroll = () => {
  showBackTop.value = window.scrollY > 400
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 首屏以下模块：滚动进入视口时逐个渐显
let revealObserver = null

const initRevealObserver = () => {
  const sections = Array.from(document.querySelectorAll('.blog-home .reveal-section'))
  if (!sections.length) return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!('IntersectionObserver' in window) || reduceMotion) {
    sections.forEach(el => el.classList.add('is-visible'))
    revealReady.value = true
    return
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })

  sections.forEach(el => revealObserver.observe(el))
  revealReady.value = true
}

// 星图背景动画
let starAnimationId = null
let bgStars = []

const initStarCanvas = () => {
  const canvas = starCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  
  const resizeCanvas = () => {
    const rect = canvas.parentElement.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    canvas.style.width = rect.width + 'px'
    canvas.style.height = rect.height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)

  // 生成背景星星
  const w = () => canvas.width / dpr
  const h = () => canvas.height / dpr
  bgStars = []
  for (let i = 0; i < 80; i++) {
    bgStars.push({
      x: Math.random() * w(),
      y: Math.random() * h(),
      r: Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.01 + Math.random() * 0.03
    })
  }

  const animate = () => {
    ctx.clearRect(0, 0, w(), h())
    bgStars.forEach(star => {
      star.twinkle += star.speed
      const alpha = 0.3 + Math.sin(star.twinkle) * 0.3
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(99, 102, 241, ${alpha})`
      ctx.fill()
    })
    starAnimationId = requestAnimationFrame(animate)
  }
  animate()
}

const destroyStarCanvas = () => {
  if (starAnimationId) {
    cancelAnimationFrame(starAnimationId)
    starAnimationId = null
  }
}

// 触碰显示小弹框
const showTagTooltip = (tag) => {
  hoveredTag.value = tag
}

// 离开隐藏
const hideTagTooltip = () => {
  hoveredTag.value = null
}

onMounted(async () => {
  await Promise.all([fetchArticles(), fetchStats(), fetchApis(), fetchNotes(), fetchTags()])
  await nextTick()
  initStarCanvas()
  initRevealObserver()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (revealObserver) {
    revealObserver.disconnect()
    revealObserver = null
  }
  destroyStarCanvas()
})

// 获取 API 列表
const fetchApis = async () => {
  try {
    const res = await getHomeApis()
    if (res.success) {
      openApis.value = res.data
    }
  } catch (error) {
    console.error('获取 API 列表失败:', error)
  }
}

// 获取首页精选笔记（取前 4 条已发布笔记）
const fetchNotes = async () => {
  try {
    const res = await api.getPublishedNotes()
    if (res.success || res.code === 200 || res.code === 0) {
      featuredNotes.value = (res.data || []).slice(0, 4)
    }
  } catch (error) {
    console.error('获取精选笔记失败:', error)
  }
}

// 根据标签获取渐变色
const tagGradients = {
  'Vue': 'linear-gradient(135deg, #42b983 0%, #35495e 100%)',
  'React': 'linear-gradient(135deg, #61dafb 0%, #20232a 100%)',
  'TypeScript': 'linear-gradient(135deg, #3178c6 0%, #235a97 100%)',
  'Node.js': 'linear-gradient(135deg, #339933 0%, #1e4d1e 100%)',
  'Python': 'linear-gradient(135deg, #3776ab 0%, #ffd43b 100%)',
  'Go': 'linear-gradient(135deg, #00add8 0%, #5dc9e2 100%)',
  'Rust': 'linear-gradient(135deg, #dea584 0%, #8b4000 100%)',
  'Java': 'linear-gradient(135deg, #f89820 0%, #5382a1 100%)',
  'JavaScript': 'linear-gradient(135deg, #f7df1e 0%, #d4b800 100%)',
  'CSS': 'linear-gradient(135deg, #264de4 0%, #2965f1 100%)',
  'HTML': 'linear-gradient(135deg, #e34f26 0%, #f16529 100%)',
  'Docker': 'linear-gradient(135deg, #2496ed 0%, #1b63a8 100%)',
  'Kubernetes': 'linear-gradient(135deg, #326ce5 0%, #1e3a6e 100%)',
  'DevOps': 'linear-gradient(135deg, #fc6d26 0%, #0db14b 100%)',
  'MongoDB': 'linear-gradient(135deg, #47a248 0%, #00684a 100%)',
  'PostgreSQL': 'linear-gradient(135deg, #336791 0%, #1e3f5f 100%)',
  'Redis': 'linear-gradient(135deg, #dc382d 0%, #8b1a1a 100%)',
  'AWS': 'linear-gradient(135deg, #ff9900 0%, #cd7f00 100%)',
  'Azure': 'linear-gradient(135deg, #0078d4 0%, #004c8c 100%)',
  'GCP': 'linear-gradient(135deg, #4285f4 0%, #1a73e8 100%)'
}

const getTagGradient = (tag) => {
  if (!tag) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  if (tagGradients[tag]) {
    return tagGradients[tag]
  }
  // 为未知标签生成一个随机渐变
  const hash = tag.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const hue1 = hash % 360
  const hue2 = (hue1 + 40) % 360
  return `linear-gradient(135deg, hsl(${hue1}, 70%, 50%) 0%, hsl(${hue2}, 70%, 40%) 100%)`
}
</script>

<style scoped>
.blog-home {
  position: relative;
  min-height: 100vh;
}

/* 背景效果 */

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
  animation: glowDrift1 12s ease-in-out infinite;
}

.bg-glow-2 {
  bottom: -200px;
  left: -200px;
  background: var(--accent-secondary);
  animation: glowDrift2 14s ease-in-out infinite;
}

@keyframes glowDrift1 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(-40px, 30px) scale(1.05); }
  50% { transform: translate(-20px, -20px) scale(0.95); }
  75% { transform: translate(30px, 10px) scale(1.03); }
}

@keyframes glowDrift2 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(40px, -30px) scale(0.95); }
  50% { transform: translate(20px, 20px) scale(1.05); }
  75% { transform: translate(-30px, -10px) scale(1.02); }
}

/* Hero 区域 */
.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding-top: 72px;
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 100px;
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-bottom: 24px;
  animation: badgeSlideIn 0.8s cubic-bezier(0.22, 0.61, 0.36, 1) both;
  animation-delay: 0.2s;
}

@keyframes badgeSlideIn {
  from {
    opacity: 0;
    transform: translateY(-16px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

.badge-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  animation: dotPulse 2s ease-in-out infinite;
}

@keyframes dotPulse {
  0%, 100% { 
    opacity: 1; 
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  50% { 
    opacity: 0.6; 
    box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
  }
}

/* ===== 文字动画 ===== */

.hero-title {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: clamp(2rem, 5vw, 3.6rem);
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 32px;
  letter-spacing: 0.04em;
  animation: titleFloat 6s ease-in-out infinite;
}

@keyframes titleFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* 副标题：逐字淡入 */
.hero-sub {
  font-size: 0.5em;
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: 0.12em;
  opacity: 0.75;
  display: inline-block;
}

.hero-sub .char {
  display: inline-block;
  opacity: 0;
  filter: blur(6px);
  animation: charReveal 0.6s cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
  animation-delay: calc(0.3s + var(--i) * 0.06s);
}

.hero-sub .char-sep {
  margin: 0 0.15em;
  color: var(--accent-primary);
  font-weight: 400;
}

/* 主标题：逐字输入 + 流光 */
.hero-main {
  font-size: 1.15em;
  letter-spacing: 0.08em;
  position: relative;
  display: inline-block;
  background: linear-gradient(
    135deg,
    var(--gradient-start) 0%,
    var(--gradient-end) 40%,
    #a78bfa 60%,
    var(--gradient-start) 100%
  );
  background-size: 300% 100%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmerFlow 6s ease-in-out infinite;
}


@keyframes charReveal {
  to {
    opacity: 1;
    filter: blur(0);
  }
}

@keyframes shimmerFlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

/* 打字光标 */
.hero-cursor {
  display: inline-block;
  margin-left: 4px;
  font-weight: 300;
  color: var(--accent-primary);
  animation: cursorBlink 1s step-end infinite;
  vertical-align: baseline;
}

@keyframes cursorBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.hero-desc {
  font-size: 1.125rem;
  color: var(--text-secondary);
  max-width: 500px;
  line-height: 1.8;
  margin-bottom: 40px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 64px;
}

.hero-actions > * {
  opacity: 0;
}

@keyframes btnSlideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, var(--gradient-start, #6366f1), var(--gradient-end, #8b5cf6));
  color: white;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.35);
}

/* 三按钮依次滑入 */
.hero-actions .btn:nth-child(1) {
  animation:
    btnSlideUp 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) 1.1s forwards,
    gradientFlow 4s ease-in-out infinite;
  background-size: 300% 300%;
}

/* 渐变流动 */
@keyframes gradientFlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.hero-actions .btn:nth-child(2) {
  animation: btnSlideUp 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) 1.2s forwards;
}

.hero-actions .btn:nth-child(3) {
  animation: btnSlideUp 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) 1.3s forwards;
}

.btn-secondary {
  background: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  transform: translateY(-3px);
  border-color: var(--accent-primary);
  background: var(--accent-glow);
}

.hero-stats {
  display: flex;
  align-items: center;
  gap: 32px;
}

.hero-stats > * {
  opacity: 0;
  animation: statFadeIn 0.6s ease forwards;
}

.hero-stats > *:nth-child(1) { animation-delay: 1.35s; }
.hero-stats > *:nth-child(2) { animation-delay: 1.4s; }
.hero-stats > *:nth-child(3) { animation-delay: 1.5s; }
.hero-stats > *:nth-child(4) { animation-delay: 1.55s; }
.hero-stats > *:nth-child(5) { animation-delay: 1.65s; }
.hero-stats > *:nth-child(6) { animation-delay: 1.7s; }
.hero-stats > *:nth-child(7) { animation-delay: 1.8s; }

@keyframes statFadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: var(--border-color);
}


/* 开放 API 模块 */
.api-section {
  position: relative;
  padding: 100px 0;
  z-index: 1;
}

.api-section .section-header,
.notes-section .section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.api-section .section-title,
.notes-section .section-title {
  margin: 0;
}

/* 查看更多按钮（模仿 ApiPage） */
.api-section .more-btn,
.notes-section .more-btn {
  padding: 4px 14px;
  font-size: 13px;
  color: var(--accent-primary);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  text-decoration: none;
}

.api-section .more-btn:hover,
.notes-section .more-btn:hover {
  color: #fff;
  background: var(--accent-primary);
  border-color: var(--accent-primary);
}

/* 接口卡片网格（模仿 ApiPage） */
.api-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 14px;
  row-gap: 20px;
}

/* 精选笔记（模仿 NotesPage 笔记本卡片） */
.notes-section {
  position: relative;
  padding: 0 0 100px;
  z-index: 1;
}

/* 笔记卡片网格：与精选接口一致的列数 */
.notes-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 14px;
  row-gap: 20px;
}

.note-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 240px;
  padding: 28px 24px 20px;
  border-radius: 16px;
  box-sizing: border-box;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

/* 右上角书页折角 */
.note-card::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, transparent 0 50%, var(--bg-secondary) 50% 100%);
  border-bottom-left-radius: 12px;
  box-shadow: -3px 3px 6px -2px rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

.note-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent-primary);
  box-shadow: 0 12px 28px -8px var(--accent-glow);
}

/* 章节统计：固定在卡片最左上角 */
.note-card .card-stats {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
}

.note-card .stats-badge {
  display: inline-block;
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--accent-primary);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  white-space: nowrap;
}

.note-card .card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 22px 4px;
}

.note-card .note-name {
  margin: 0 0 12px;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.5;
  color: var(--text-primary);
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.note-card .note-preface {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
}

.note-card .card-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 4px 14px;
}

.note-card .progress-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.note-card .progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
  transition: width 0.3s ease;
}

.note-card .progress-text {
  flex-shrink: 0;
  min-width: 32px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  text-align: right;
}

.note-card .card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--border-color);
}

.note-card .note-author {
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.note-card .note-time {
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

/* 卡片字数 / 代码行数：序言下方，右对齐 */
.note-card .card-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-self: flex-end;
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.note-card .meta-stat {
  white-space: nowrap;
}

/* 空状态 */
.empty-state {
  padding: 40px 20px;
  text-align: center;
  font-size: 14px;
  color: var(--text-tertiary);
}

/* 最新文章 */
.articles {
  position: relative;
  padding: 40px 0 20px;
  z-index: 1;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 48px;
}

.section-title {
  font-size: 1.4rem;
  font-weight: 700;
}

.section-more {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 14px;
  text-decoration: none;
  transition: all 0.3s ease;
}

.section-more:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background: var(--accent-glow);
}

.section-more svg {
  transition: transform 0.3s ease;
}

.section-more:hover svg {
  transform: translateX(4px);
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 80px 0;
  color: var(--text-muted);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 80px 0;
  color: var(--text-muted);
}

.empty-state svg {
  opacity: 0.5;
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.article-card {
  background: var(--bg-card);
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.article-card.placeholder {
  visibility: hidden;
  pointer-events: none;
}

.article-image {
  height: 120px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.article-tag-large {
  position: absolute;
  top: 10px;
  left: 14px;
  font-size: 0.75rem;
  font-weight: 600;
  color: white;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(4px);
  padding: 3px 10px;
  border-radius: 6px;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.article-cover-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: white;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding: 0 16px;
  margin-top: 24px;
}

.article-content {
  padding: 24px;
}

.article-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.article-stats {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-item svg {
  opacity: 0.7;
}

.article-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-desc {
  font-size: 0.875rem;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-align: left;
}

.article-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.article-author-name {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.article-views {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.article-views svg {
  opacity: 0.6;
}

.article-link {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--accent-primary);
}

.article-link:hover {
  color: var(--accent-secondary);
}

/* 标签星图 */
.tags {
  position: relative;
  padding: 20px 0 60px;
  z-index: 1;
}

.tags .section-title {
  margin-bottom: 16px;
  text-align: center;
}

.star-map-wrapper {
  position: relative;
  width: 100%;
  height: 380px;
  overflow: visible;
}

.star-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.star-nodes {
  position: relative;
  width: 100%;
  height: 100%;
}

.star-node {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--size);
  height: var(--size);
  margin-left: calc(var(--size) / -2);
  margin-top: calc(var(--size) / -2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.3s ease;
  animation: nodeFloat 6s ease-in-out infinite;
  z-index: 2;
}

.star-node:hover {
  transform: scale(1.25);
  z-index: 10;
}

.star-node.active {
  transform: scale(1.3);
  z-index: 10;
}

.node-glow {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  opacity: 0.15;
  filter: blur(8px);
  transition: opacity 0.3s ease, filter 0.3s ease;
}

.star-node:hover .node-glow {
  opacity: 0.35;
  filter: blur(16px);
}

.node-name {
  position: relative;
  padding: 8px 18px;
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 100px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  transition: all 0.3s ease;
  backdrop-filter: blur(12px);
}

.star-node:hover .node-name {
  border-color: var(--node-color);
  color: var(--node-color);
  box-shadow: 0 0 24px rgba(255, 255, 255, 0.08);
}

@keyframes nodeFloat {
  0%, 100% { transform: translateY(0px); }
  25% { transform: translateY(-8px); }
  50% { transform: translateY(4px); }
  75% { transform: translateY(-6px); }
}

/* 小弹框 */
.tag-tooltip {
  position: absolute;
  top: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 10px 16px;
  display: flex;
  gap: 14px;
  white-space: nowrap;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(12px);
  z-index: 100;
  animation: tooltipIn 0.2s ease;
  pointer-events: none;
}

.tip-arrow {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 6px solid var(--border-color);
}

.tip-arrow::after {
  content: '';
  position: absolute;
  top: 1px;
  left: -5px;
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-bottom: 5px solid var(--bg-card);
}

.tip-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.tip-val {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
  font-family: 'JetBrains Mono', monospace;
}

.tip-lbl {
  font-size: 0.7rem;
  color: var(--text-secondary);
}

@keyframes tooltipIn {
  from { opacity: 0; transform: translateX(-50%) translateY(4px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

/* 页脚 */
.footer {
  position: relative;
  padding: 60px 0;
  border-top: 1px solid var(--border-color);
  z-index: 1;
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.footer-desc {
  color: var(--text-secondary);
  margin-bottom: 24px;
}

.footer-links {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.footer-link {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.footer-link:hover {
  color: var(--accent-primary);
}

.footer-copy {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.icp-info {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.icp-info a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.8rem;
  transition: color 0.3s ease;
}

.icp-info a:hover {
  color: var(--accent-primary);
}

.icp-icon {
  width: 14px;
  height: 14px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .articles-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .api-grid,
  .notes-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 992px) {
  .articles-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .api-grid,
  .notes-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 1.6rem;
    gap: 6px;
    margin-bottom: 24px;
  }

  .hero-sub {
    font-size: 0.55em;
  }

  .hero-main {
    font-size: 1.2em;
  }

  .hero-actions {
    flex-direction: column;
  }

  .hero-stats {
    gap: 24px;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .articles-grid {
    grid-template-columns: 1fr;
  }

  .api-grid,
  .notes-grid {
    grid-template-columns: 1fr;
  }
  
  .api-section {
    padding: 60px 0;
  }

  .notes-section {
    padding: 0 0 60px;
  }
  
  .api-section .section-title,
  .notes-section .section-title {
    font-size: 1.3rem;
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

/* ===== 首页新版内容布局覆盖（沿用主题变量，不改主题配色） ===== */
.hero {
  display: block;
  min-height: 100vh;
  padding: 92px 0 0;
}

.hero .container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  min-height: calc(100vh - 92px);
  padding-bottom: 52px;
  border-bottom: 1px solid var(--border-color);
}

@keyframes heroReveal {
  from {
    opacity: 0;
    transform: translateY(-14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero .page-eyebrow,
.hero .hero-title,
.hero .hero-desc,
.hero .hero-actions,
.hero-stats {
  animation: heroReveal 0.62s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.hero .page-eyebrow { animation-delay: 0.04s; }
.hero .hero-title { animation-delay: 0.14s; }
.hero .hero-desc { animation-delay: 0.24s; }
.hero .hero-actions { animation-delay: 0.34s; }
.hero-stats { animation-delay: 0.44s; }

.page-eyebrow,
.section-eyebrow {
  margin: 0 0 12px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.hero-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0 0 18px;
  font-size: clamp(30px, 3.6vw, 44px);
  font-weight: 500;
  line-height: 1.36;
  letter-spacing: 1px;
  animation: none;
}

.hero-title span {
  display: block;
}

.hero-desc {
  max-width: 640px;
  margin: 0 0 26px;
  font-size: 14px;
  line-height: 1.75;
}

.hero-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 22px;
  margin: 0 0 48px;
}

.hero-actions > * {
  opacity: 1;
  animation: none;
}

.hero-link {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.hero-link:hover {
  color: var(--accent-primary);
  background: transparent;
}

.hero-link-active {
  color: var(--text-primary);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  max-width: 760px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

.hero-stats > * {
  opacity: 1;
  animation: none;
}

.hero-stats .stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 0 24px;
  border-right: 1px solid var(--border-color);
}

.hero-stats .stat-item:first-child {
  padding-left: 0;
}

.hero-stats .stat-item:last-child {
  padding-right: 0;
  border-right: 0;
}

.hero-stats .stat-value {
  font-size: 24px;
  font-weight: 500;
  line-height: 1.2;
}

.hero-stats .stat-label {
  font-size: 12px;
}

.articles {
  padding: 56px 0 24px;
}

.articles .section-header,
.notes-section .section-header,
.tags .section-header {
  align-items: flex-end;
  margin-bottom: 30px;
}

.section-heading-text {
  min-width: 0;
}

.section-heading-text .section-eyebrow {
  margin-bottom: 8px;
}

.articles .section-title,
.notes-section .section-title,
.tags .section-title {
  margin: 0;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.text-more {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  white-space: nowrap;
}

.text-more:hover {
  color: var(--accent-primary);
  background: transparent;
}

.section-meta {
  font-size: 12px;
  color: var(--text-secondary);
}

.articles-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 56px;
  row-gap: 0;
}

.article-row {
  min-width: 0;
  padding: 28px 0;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.article-row.placeholder {
  visibility: hidden;
  pointer-events: none;
}

.article-tag-label {
  margin: 0 0 12px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: var(--accent-primary);
}

.article-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.55;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.article-row:hover .article-title {
  color: var(--accent-primary);
}

.article-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.7;
  text-align: left;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 6px;
  margin: 0;
  font-size: 11px;
  color: var(--text-secondary);
}

.meta-dot,
.meta-slash {
  opacity: 0.55;
}

.tags {
  padding: 0 0 88px;
}

.tags .section-title {
  margin-bottom: 0;
  text-align: left;
}

.tag-pill-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 12px;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.tag-pill::before {
  content: '';
  width: 6px;
  height: 6px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--tag-color, var(--accent-primary));
}

.tag-pill:hover {
  color: var(--text-primary);
  border-color: var(--tag-color, var(--accent-primary));
}

.empty-tags {
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 992px) {
  .hero-stats .stat-item {
    padding: 0 16px;
  }

  .articles-grid {
    column-gap: 32px;
  }
}

@media (max-width: 768px) {
  .hero {
    padding-top: 80px;
  }

  .hero .container {
    min-height: calc(100vh - 80px);
    padding-bottom: 40px;
  }

  .hero-title {
    font-size: 26px;
  }

  .hero-desc {
    font-size: 13px;
  }

  .hero-actions {
    gap: 18px;
    margin-bottom: 36px;
  }

  .hero-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 20px;
  }

  .hero-stats .stat-item:nth-child(2) {
    padding-right: 0;
    border-right: 0;
  }

  .hero-stats .stat-item:nth-child(3) {
    padding-left: 0;
  }

  .hero-stats .stat-value {
    font-size: 20px;
  }

  .articles .section-header,
  .notes-section .section-header,
  .tags .section-header {
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 24px;
  }

  .articles .section-title,
  .notes-section .section-title,
  .tags .section-title {
    font-size: 20px;
  }

  .articles {
    padding: 44px 0 12px;
  }

  .articles-grid {
    grid-template-columns: 1fr;
  }

  .article-row {
    padding: 22px 0;
  }

  .tags {
    padding-bottom: 64px;
  }
}

.reveal-ready .reveal-section {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1);
}

.reveal-ready .reveal-section.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .hero .page-eyebrow,
  .hero .hero-title,
  .hero .hero-desc,
  .hero .hero-actions,
  .hero-stats {
    animation: none;
    opacity: 1;
    transform: none;
  }

  .reveal-ready .reveal-section {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
