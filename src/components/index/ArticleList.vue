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
          <span>{{ totalCount }} 篇文章</span>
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

        <!-- 检索栏：下划线输入，点击筛选或按回车后应用关键词 -->
        <div v-if="!initialLoading" class="filter-bar">
          <div class="search-box">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16" y2="16" />
            </svg>
            <input
              v-model="searchInput"
              type="text"
              placeholder="搜索文章标题、关键词..."
              @keyup.enter="applySearch"
            />
          </div>
          <button type="button" class="search-submit" title="确认筛选" @click="applySearch">筛选</button>
        </div>

        <!-- 加载状态 -->
        <div v-if="initialLoading" class="loading-state">
          <div class="loading-spinner"></div>
          <span>加载中...</span>
        </div>

        <!-- 文章内容区 -->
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
                <span class="sidebar-tag-count">{{ totalTagCount }}</span>
              </button>
              <button
                v-for="tag in tagOptions"
                :key="tag.id"
                type="button"
                class="sidebar-tag-item"
                :class="{ active: selectedTag === tag.id }"
                :aria-pressed="selectedTag === tag.id"
                @click="selectTag(tag.id)"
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
                共 {{ totalCount }} 篇 · 第
                <button type="button" class="page-nav" :disabled="currentPage === 1" aria-label="上一页" title="上一页" @click="currentPage--">‹</button>
                {{ currentPage }} / {{ totalPages }}
                <button type="button" class="page-nav" :disabled="currentPage === totalPages" aria-label="下一页" title="下一页" @click="currentPage++">›</button>
                页
              </span>
            </div>

            <!-- 空状态只替换列表内容，保留左侧标签与分页栏 -->
            <div v-if="articles.length === 0 && (searchQuery || selectedTag)" class="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <p>未找到匹配的文章</p>
            </div>
            <div v-else-if="totalCount === 0" class="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
              <p>暂无文章</p>
            </div>
            <div v-else class="article-groups">
              <article
                v-for="article in articles"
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
                    <span class="article-list-tag" :style="{ color: tagColorMap[article.tagValue] || tagColorMap[article.tag] }">{{ article.tag }}</span>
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

// 仅首次数据加载显示整页加载态；后续切页/筛选保留现有 DOM，避免页面跳动
const initialLoading = ref(true)
// 当前页文章：由服务端按 tag/pageNum/pageSize 返回，固定每页 5 条
const articles = ref([])
// 文章总数：来自 /index/article/queryAllArticleCount 的 data.count
const totalCount = ref(0)
const latestUpdate = ref('—')

// 检索：searchInput 为输入框内容，searchQuery 为已确认并传给服务端的关键词
const searchInput = ref('')
const searchQuery = ref('')
// 选中标签的 tag_id（来自 /index/article/queryAllTagStatics）
const selectedTag = ref('')

// 确认筛选：点击按钮或按回车后才应用关键词并回到第 1 页
const applySearch = () => {
  searchQuery.value = searchInput.value.trim()
  currentPage.value = 1
}

// 分页：页码与每页条数传给接口，列表顺序完全由接口决定
const currentPage = ref(1)
const PAGE_SIZE = 5

// 左侧标签统计（接口 /index/article/queryAllTagStatics）
const tagOptions = ref([])

// 「全部文章」数量 = 各标签文章数之和，固定不随搜索/筛选变化
const totalTagCount = computed(() =>
  tagOptions.value.reduce((sum, t) => sum + (Number(t.count) || 0), 0)
)

// 点击标签筛选（再次点击同一标签取消筛选）
const selectTag = (tagId) => {
  selectedTag.value = selectedTag.value === tagId ? '' : tagId
  currentPage.value = 1
}

// 列表元信息：2026.11.26 · 19:51 / 10 分钟阅读
const formatArticleDate = (date) => String(date || '').slice(0, 10).replace(/-/g, '.')
const formatArticleTime = (date) => String(date || '').slice(11, 16)

// 标签 id / 名称 → 颜色映射，用于文章标签着色
const tagColorMap = computed(() => {
  const map = {}
  tagOptions.value.forEach((t) => {
    map[t.id] = t.color
    map[t.name] = t.color
  })
  return map
})

const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)))

const goToArticle = (article) => {
  router.push(`/article/${article.id}`)
}

const handleNavigate = (menu) => {
  if (menu === '首页') {
    router.push('/')
  }
}

// 获取左侧标签统计
const fetchTags = async () => {
  try {
    const res = await api.getAllTagStatics()
    if (res.success && Array.isArray(res.data)) {
      tagOptions.value = res.data.map(t => ({
        id: t.id,
        name: t.name,
        color: t.color,
        count: t.articleCount
      }))
    }
  } catch (error) {
    console.error('获取标签列表失败:', error)
  }
}

// 总数只与筛选条件（标签 / 关键词）有关，与页码无关；seq 防止旧响应覆盖新结果
let countSeq = 0
let articleSeq = 0

const fetchCount = async () => {
  const seq = ++countSeq
  try {
    const res = await api.getAllArticleCount({
      tag: selectedTag.value,
      searchValue: searchQuery.value.trim()
    })
    if (seq !== countSeq) return
    totalCount.value = Number(res.data?.count ?? 0)
  } catch (error) {
    if (seq === countSeq) {
      console.error('获取文章总数失败:', error)
      totalCount.value = 0
    }
  }
}

// 列表顺序完全沿用接口返回，前端不做排序或反转
const fetchArticles = async () => {
  const seq = ++articleSeq
  try {
    const res = await api.getAllArticles({
      tag: selectedTag.value,
      searchValue: searchQuery.value.trim(),
      pageNum: currentPage.value,
      pageSize: PAGE_SIZE
    })
    if (seq !== articleSeq) return
    const list = Array.isArray(res.data) ? res.data : []
    articles.value = list
    // 首次无筛选第 1 页时记录全站最近更新日期，供页头统计展示
    if (!selectedTag.value && !searchQuery.value.trim() && currentPage.value === 1 && list[0]?.date) {
      latestUpdate.value = String(list[0].date).slice(0, 10).replace(/-/g, '.')
    }
  } catch (error) {
    if (seq === articleSeq) {
      console.error('获取文章列表失败:', error)
      articles.value = []
    }
  } finally {
    if (seq === articleSeq) {
      initialLoading.value = false
    }
  }
}

// 仅筛选条件变化时才重算总数；翻页只请求当前页列表
watch([selectedTag, searchQuery], () => {
  fetchCount()
})

watch([currentPage, selectedTag, searchQuery], () => {
  fetchArticles()
})

onMounted(() => {
  fetchCount()
  fetchArticles()
  fetchTags()
})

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

/* 检索栏：下划线输入 + 确认筛选按钮 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 36px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}

.search-box {
  flex: 1 1 auto;
  max-width: 460px;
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

.search-submit {
  flex: 0 0 auto;
  height: 38px;
  padding: 0 18px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: transparent;
  color: var(--text-primary);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.search-submit:hover {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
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
  gap: 16px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-secondary);
}

.list-count {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.page-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: transparent;
  color: var(--text-primary);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.page-nav:hover:not(:disabled) {
  color: var(--accent-primary);
  border-color: var(--accent-primary);
  background: var(--accent-glow);
}

.page-nav:disabled {
  opacity: 0.35;
  cursor: default;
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
  justify-content: flex-start;
  min-height: 505px;
  padding: 10px 0 80px;
  color: var(--text-secondary);
  gap: 8px;
}

.empty-state svg {
  width: 36px;
  height: 36px;
  opacity: 0.5;
}

/* 文章列表：只保留行分隔线；固定最小高度避免末页条数少时页面跳动 */
.article-groups {
  display: flex;
  flex-direction: column;
  min-height: 505px;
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
    align-items: stretch;
    gap: 28px;
  }

  .article-sidebar,
  .article-main {
    width: 100%;
  }

  .article-sidebar {
    flex: none;
    position: static;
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

  .list-toolbar {
    gap: 12px;
    font-size: 11px;
  }

  /* 触摸端放大分页点击区 */
  .page-nav {
    min-width: 40px;
    height: 40px;
  }

  .article-groups,
  .empty-state {
    min-height: 441px;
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
