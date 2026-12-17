<template>
  <div class="article-list-page">
    <!-- 背景效果 -->
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>
    <!-- 主题背景装饰（随主题切换树木/风车等元素） -->
    <BgScenery />

    <!-- 导航栏 -->
    <Navbar activeMenu="文章" @navigate="handleNavigate" />

    <!-- 页面标题 -->
    <section class="page-header">
      <div class="container">
        <p class="page-eyebrow">WRITING / ARCHIVE</p>
        <h1 class="page-title">技术文章</h1>
        <p class="page-desc">总该写点什么吧 —— 记录踩过的坑、读过的源码，和一点点思考。</p>
        <div class="page-stats">
          <span>{{ allArticles.length }} 篇文章</span>
          <span class="stat-dot">·</span>
          <span>{{ tagOptions.length }} 个标签</span>
          <span class="stat-dot">·</span>
          <span>最近更新 {{ latestUpdate }}</span>
        </div>
      </div>
    </section>

    <!-- 文章模块列表 -->
    <section class="article-sections">
      <div class="container">

        <!-- 检索栏：下划线输入，支持标题与关键词 -->
        <div v-if="!loading" class="filter-bar">
          <div class="search-box">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16" y2="16" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索文章标题、关键词..."
            />
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <span>加载中...</span>
        </div>

        <!-- 检索空结果 -->
        <div v-else-if="filteredArticles.length === 0 && (searchQuery || selectedTag)" class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <p>未找到匹配的文章</p>
        </div>

        <!-- 空状态 -->
        <div v-else-if="allArticles.length === 0" class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          <p>暂无文章</p>
        </div>

        <!-- 文章内容区（有结果时显示） -->
        <div v-else class="article-layout">
          <!-- 标签筛选：桌面为竖排列表，窄屏为横向滑动 chip -->
          <aside class="article-sidebar">
            <p class="section-eyebrow">TAGS / 标签</p>
            <div class="sidebar-nav">
              <button
                type="button"
                class="sidebar-tag-item"
                :class="{ active: !selectedTag }"
                :aria-pressed="!selectedTag"
                @click="selectTag('')"
              >
                <span class="sidebar-tag-name">全部文章</span>
                <span class="sidebar-tag-count">{{ allArticles.length }}</span>
              </button>
              <button
                v-for="tag in tagOptions"
                :key="tag.name"
                type="button"
                class="sidebar-tag-item"
                :class="{ active: selectedTag === tag.name }"
                :aria-pressed="selectedTag === tag.name"
                @click="selectTag(tag.name)"
              >
                <span class="sidebar-tag-name">{{ tag.name }}</span>
                <span class="sidebar-tag-count">{{ tag.count }}</span>
              </button>
            </div>
          </aside>

          <!-- 右侧主内容 -->
          <div class="article-main">
            <div class="list-toolbar">
              <span class="list-count">
                共 {{ filteredArticles.length }} 篇 · 第
                <button type="button" class="page-nav" :disabled="currentPage === 1" aria-label="上一页" @click="currentPage--">‹</button>
                {{ currentPage }} / {{ totalPages }}
                <button type="button" class="page-nav" :disabled="currentPage === totalPages" aria-label="下一页" @click="currentPage++">›</button>
                页
              </span>
              <button type="button" class="sort-toggle" @click="toggleSort">
                按发布时间{{ sortDescending ? '降序 ↓' : '升序 ↑' }}
              </button>
            </div>

            <div class="article-groups">
              <article
                v-for="article in visibleArticles"
                :key="article.id"
                class="article-list-item"
                @click="goToArticle(article)"
              >
                <div class="article-list-main">
                  <h3 class="article-list-title">{{ article.title }}</h3>
                  <div class="article-list-meta">
                    <span>{{ formatArticleDate(article.date) }}</span>
                    <span class="meta-dot">·</span>
                    <span>{{ formatArticleTime(article.date) }}</span>
                    <span class="meta-slash">/</span>
                    <span>{{ article.readTime }} 分钟阅读</span>
                    <span class="article-list-tag" :style="{ color: tagColorMap[article.tag] }">{{ article.tag }}</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api/article'
import Navbar from '../component/Navbar.vue'
import BgScenery from '../component/BgScenery.vue'
import Footer from '../component/Footer.vue'

const router = useRouter()

const loading = ref(true)
const allArticles = ref([])

// 检索
const searchQuery = ref('')
const selectedTag = ref('')

// 列表分页与排序：默认沿用接口顺序（发布时间降序）
const currentPage = ref(1)
const sortDescending = ref(true)
const PAGE_SIZE = 9

// 所有可用标签（从接口获取，含颜色）
const availableTags = ref([])

// 点击标签筛选（再次点击同一标签取消筛选）
const selectTag = (tag) => {
  selectedTag.value = selectedTag.value === tag ? '' : tag
}

// 列表元信息：2026.11.26 · 19:51 / 10 分钟阅读
const formatArticleDate = (date) => String(date || '').slice(0, 10).replace(/-/g, '.')
const formatArticleTime = (date) => String(date || '').slice(11, 16)

const toggleSort = () => {
  sortDescending.value = !sortDescending.value
  currentPage.value = 1
}

watch([searchQuery, selectedTag], () => {
  currentPage.value = 1
})

// 标签名 → 颜色映射，用于分组圆点和文章标签着色
const tagColorMap = computed(() => {
  const map = {}
  availableTags.value.forEach((t) => {
    map[t.name] = t.color
  })
  return map
})

onMounted(() => {
  fetchArticles()
  fetchTags()
})

// 过滤后的文章：仅做筛选，保持接口返回顺序
const filteredArticles = computed(() => {
  let filtered = allArticles.value

  if (searchQuery.value.trim()) {
    const keyword = searchQuery.value.trim().toLowerCase()
    filtered = filtered.filter(a => a.title && a.title.toLowerCase().includes(keyword))
  }

  if (selectedTag.value) {
    filtered = filtered.filter(a => a.tag === selectedTag.value)
  }

  return filtered
})

// 侧栏标签选项：按文章首次出现的顺序统计，不改动文章列表顺序
const tagOptions = computed(() => {
  const counts = {}
  allArticles.value.forEach((article) => {
    const name = article.tag || '未分类'
    counts[name] = (counts[name] || 0) + 1
  })
  return Object.keys(counts).map(name => ({
    name,
    count: counts[name],
    color: tagColorMap.value[name]
  }))
})

// 页头统计：按文章日期取最近更新
const latestUpdate = computed(() => {
  const dates = allArticles.value
    .map(article => String(article.date || '').slice(0, 10))
    .filter(Boolean)
    .sort()
  return dates.length ? dates[dates.length - 1].replace(/-/g, '.') : '—'
})

// 默认保持接口顺序，切换升序时仅反转当前筛选结果
const sortedArticles = computed(() => {
  return sortDescending.value
    ? filteredArticles.value
    : [...filteredArticles.value].reverse()
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredArticles.value.length / PAGE_SIZE)))

const visibleArticles = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return sortedArticles.value.slice(start, start + PAGE_SIZE)
})

const goToArticle = (article) => {
  router.push(`/article/${article.id}`)
}

// 获取所有文章
const fetchArticles = async () => {
  try {
    loading.value = true
    const res = await api.getAllArticles()
    // 兼容 res.success 和 res.data 两种判断方式
    const data = res.success ? res.data : (res.data ? res.data : [])
    if (res.success || res.data) {
      allArticles.value = data
      currentPage.value = 1
      sortDescending.value = true
    } else {
      console.warn('ArticleList 接口未返回有效数据:', res)
    }
  } catch (error) {
    console.error('获取文章列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取所有标签
const fetchTags = async () => {
  try {
    const res = await api.getIndexArticleTags()
    if (res.success) {
      availableTags.value = (res.data || []).map(t => ({
        name: t.name,
        color: t.color || '#6366f1'
      }))
    }
  } catch (error) {
    console.error('获取标签列表失败:', error)
  }
}

</script>

<style scoped>
.article-list-page {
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
}

.bg-glow-2 {
  bottom: -200px;
  left: -200px;
  background: var(--accent-secondary);
}

/* 页面标题 */
.page-header {
  padding: 96px 0 0;
  text-align: left;
  position: relative;
  z-index: 1;
}

.page-header .container {
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 28px;
}

.page-eyebrow,
.section-eyebrow {
  margin: 0 0 14px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.page-title {
  font-size: 34px;
  font-weight: 500;
  letter-spacing: 1px;
  color: var(--text-primary);
  margin: 0 0 14px;
}

.page-desc {
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-muted);
  margin: 0 0 14px;
}

.page-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
}

.stat-dot {
  opacity: 0.6;
}

/* 检索栏：下划线输入 */
.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 36px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}

.search-box {
  flex: 0 0 auto;
  width: min(100%, 460px);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 2px;
  border: none;
  border-bottom: 1px solid var(--border-color);
  border-radius: 0;
  background: transparent;
  transition: border-color 0.3s;
}

.search-box:focus-within {
  background: transparent;
  border-bottom-color: var(--accent-primary);
}

.search-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--text-secondary);
}

.search-box input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  font-size: 14px;
  color: var(--text-primary);
}

.search-box input::placeholder {
  color: var(--text-secondary);
}

/* 文章区域 */
.article-sections {
  padding: 32px 0 60px;
  position: relative;
  z-index: 1;
}

/* 侧边栏 + 主内容布局 */
.article-layout {
  display: flex;
  gap: 48px;
  align-items: flex-start;
}

.article-sidebar {
  flex: 0 0 150px;
  position: sticky;
  top: 96px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-tag-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 8px 10px 8px 12px;
  border: 0;
  border-left: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.sidebar-tag-item:hover {
  color: var(--text-primary);
}

.sidebar-tag-item.active {
  border-left-color: var(--accent-primary);
  color: var(--text-primary);
  font-weight: 500;
}

.sidebar-tag-name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-tag-count {
  margin-left: 8px;
  font-size: 11px;
  color: var(--text-secondary);
}

/* 右侧主内容 */
.article-main {
  flex: 1;
  min-width: 0;
}

.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-secondary);
}

.page-nav,
.sort-toggle {
  padding: 0 3px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.page-nav:disabled {
  opacity: 0.35;
  cursor: default;
}

.sort-toggle:hover {
  color: var(--accent-primary);
}

.article-list-tag {
  display: inline-flex;
  align-items: center;
  max-width: 120px;
  padding: 3px 8px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  background: transparent;
  pointer-events: none;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: var(--text-secondary);
  gap: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(59, 130, 246, 0.1);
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
  padding: 80px 0;
  color: var(--text-secondary);
  gap: 16px;
}

.empty-state svg {
  opacity: 0.5;
}

/* 文章列表：只保留行分隔线 */
.article-groups {
  display: flex;
  flex-direction: column;
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 0;
}

.article-list-item {
  display: block;
  padding: 22px 0;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.article-list-item:last-child {
  border-bottom: none;
}

.article-list-main {
  min-width: 0;
}

/* 元信息行：2026.11.26 · 19:51 / 10 分钟阅读 + 标签 */
.article-list-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11px;
  color: var(--text-secondary);
  margin: 0;
}

.meta-dot,
.meta-slash {
  opacity: 0.55;
}

.article-list-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 15px;
  font-weight: 400;
  color: var(--text-primary);
  line-height: 1.6;
  margin: 0 0 10px;
  transition: color 0.3s;
}

.article-list-item:hover .article-list-title {
  color: var(--accent-primary);
}

/* 页脚 */
.footer {
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  padding: 40px 0;
  position: relative;
  z-index: 1;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.footer-content {
  text-align: center;
  margin-bottom: 16px;
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.footer-desc {
  font-size: 14px;
  color: var(--text-secondary);
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.footer-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.footer-links a:hover {
  color: var(--accent-primary);
}

.footer-divider {
  color: var(--text-secondary);
}

.footer-copyright {
  font-size: 12px;
  color: var(--text-secondary);
  text-align: center;
}

/* 响应式 */
@media (max-width: 992px) {
  .article-layout {
    flex-direction: column;
    gap: 28px;
  }

  .article-sidebar {
    flex: none;
    position: static;
    width: 100%;
  }

  .section-eyebrow {
    margin-bottom: 12px;
  }

  .sidebar-nav {
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 6px;
    scrollbar-width: none;
  }

  .sidebar-nav::-webkit-scrollbar {
    display: none;
  }

  .sidebar-tag-item {
    flex: 0 0 auto;
    width: auto;
    padding: 7px 10px;
    border: 1px solid var(--border-color);
    border-left: 1px solid var(--border-color);
    border-radius: 4px;
    font-size: 12px;
  }

  .sidebar-tag-item.active {
    border-color: var(--accent-primary);
    border-left-color: var(--accent-primary);
  }

  .sidebar-tag-count {
    margin-left: 6px;
  }
}

@media (max-width: 768px) {
  .page-header {
    padding: 92px 0 0;
  }

  .page-header .container {
    padding-bottom: 24px;
  }

  .page-title {
    font-size: 26px;
  }

  .page-desc {
    font-size: 13px;
  }

  .page-stats {
    flex-wrap: wrap;
    gap: 6px;
  }

  .article-sections {
    padding-top: 28px;
  }

  .filter-bar {
    margin-bottom: 28px;
  }

  .search-box {
    width: 100%;
  }

  .list-toolbar {
    gap: 12px;
    font-size: 11px;
  }

  .article-list-item {
    padding: 18px 0;
  }

  .article-list-title {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 0 16px;
  }

  .page-header {
    padding: 88px 0 0;
  }

  .page-eyebrow {
    margin-bottom: 12px;
    font-size: 10px;
  }

  .page-title {
    font-size: 24px;
  }

  .page-stats {
    font-size: 11px;
  }

  .article-sections {
    padding-bottom: 48px;
  }

  .filter-bar {
    margin-bottom: 24px;
  }

  .search-box input {
    font-size: 13px;
  }

  .list-toolbar {
    align-items: flex-start;
  }

  .sort-toggle {
    white-space: nowrap;
  }

  .article-list-meta {
    gap: 6px;
    font-size: 10px;
  }

  .article-list-tag {
    padding: 2px 6px;
    font-size: 10px;
  }
}
</style>
