import { createRouter, createWebHistory } from 'vue-router'
import BlogHome from '../components/index/BlogHome.vue'
import ArticleList from '../components/index/ArticleList.vue'
import ArticleDetail from '../components/index/ArticleDetail.vue'
import ArticleImmersive from '../components/index/ArticleImmersive.vue'
import About from '../components/index/About.vue'
import NotesPage from '../components/index/NotesPage.vue'
import NoteReader from '../components/index/NoteReader.vue'
import RandomStudy from '../components/index/RandomStudy.vue'
import StudyDomain from '../components/index/StudyDomain.vue'
import MindMap from '../components/index/MindMap.vue'
import KnowledgeBase from '../components/index/KnowledgeBase.vue'
import ApiPage from '../components/index/ApiPage.vue'
import ApiDetail from '../components/index/ApiDetail.vue'
import AdminDashboard from '../components/admin/AdminDashboard.vue'
import AdminDraftList from '../components/admin/AdminDraftList.vue'
import AdminPublishedList from '../components/admin/AdminPublishedList.vue'
import AdminArticleEditor from '../components/admin/AdminArticleEditor.vue'
import ArticleFocusEditor from '../components/admin/ArticleFocusEditor.vue'
import AdminApiList from '../components/admin/AdminApiList.vue'
import AdminApiEditor from '../components/admin/AdminApiEditor.vue'
import AdminTagManagement from '../components/admin/AdminTagManagement.vue'
import AdminLogin from '../components/admin/AdminLogin.vue'
import AdminMyInfo from '../components/admin/AdminMyInfo.vue'
import AdminProjectForm from '../components/admin/AdminProjectForm.vue'
import AdminProjects from '../components/admin/AdminProjects.vue'
import AdminSelfProjects from '../components/admin/AdminSelfProjects.vue'
import AdminNoteList from '../components/admin/AdminNoteList.vue'
import AdminNoteTagManagement from '../components/admin/AdminNoteTagManagement.vue'
import AdminChapterPage from '../components/admin/AdminChapterPage.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: BlogHome
  },
  {
    path: '/articles',
    name: 'ArticleList',
    component: ArticleList
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: ArticleDetail
  },
  {
    path: '/article/:id/immersive',
    name: 'ArticleImmersive',
    component: ArticleImmersive
  },
  {
    path: '/apis',
    name: 'ApiPage',
    component: ApiPage
  },
  {
    path: '/apis/:id',
    name: 'ApiDetail',
    component: ApiDetail
  },
  {
    path: '/about',
    name: 'About',
    component: About
  },
  {
    path: '/notes',
    name: 'NotesPage',
    component: NotesPage
  },
  {
    path: '/notes/:id',
    name: 'NoteReader',
    component: NoteReader
  },
  {
    path: '/random-study',
    name: 'RandomStudy',
    component: RandomStudy
  },
  {
    path: '/study-domain',
    name: 'StudyDomain',
    component: StudyDomain
  },
  {
    path: '/mindmap',
    name: 'MindMap',
    component: MindMap
  },
  {
    path: '/knowledge',
    name: 'KnowledgeBase',
    component: KnowledgeBase
  },
  {
    path: '/admin',
    redirect: '/admin/login'
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLogin
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/drafts',
    name: 'AdminDraftList',
    component: AdminDraftList,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/published',
    name: 'AdminPublishedList',
    component: AdminPublishedList,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/editor',
    name: 'AdminArticleEditor',
    component: AdminArticleEditor,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/editor/focus',
    name: 'ArticleFocusEditor',
    component: ArticleFocusEditor,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/apis',
    name: 'AdminApiList',
    component: AdminApiList,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/apis/editor',
    name: 'AdminApiEditor',
    component: AdminApiEditor,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/tags',
    name: 'AdminTagManagement',
    component: AdminTagManagement,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/profile',
    name: 'AdminMyInfo',
    component: AdminMyInfo,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/projects',
    name: 'AdminProjects',
    component: AdminProjects,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/projects/form',
    name: 'AdminProjectForm',
    component: AdminProjectForm,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/self-projects',
    name: 'AdminSelfProjects',
    component: AdminSelfProjects,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/notes',
    name: 'AdminNoteList',
    component: AdminNoteList,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/notes/tags',
    name: 'AdminNoteTagManagement',
    component: AdminNoteTagManagement,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/chapter',
    name: 'AdminChapterPage',
    component: AdminChapterPage,
    meta: { requiresAuth: true }
  },
  // 兜底路由：未匹配的路径（如直接访问 /index.html）重定向回首页，避免 router-view 空渲染导致白屏
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  },
  ]

const router = createRouter({
  // 部署在 /website 上下文时自动带上前缀（vite base），开发期为 '/'
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫：检查登录状态（authorization_token 由登录接口返回并保存）
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('authorization_token')

  // 如果路由需要认证
  if (to.meta.requiresAuth) {
    if (!token) {
      // 未登录，跳转到登录页面
      next('/admin/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
