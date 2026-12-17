<template>
  <div class="code-block" :class="'is-' + language">
    <div class="code-header">
      <div class="code-header-left">
        <span class="file-icon"></span>
        <span class="code-lang">{{ langLabel }}</span>
      </div>
      <button class="copy-btn" :class="{ copied }" type="button" @click="copyCode">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        <span>{{ copied ? '已复制!' : '复制' }}</span>
      </button>
    </div>
    <div class="code-body">
      <pre><code :class="[languageClass, 'hljs']" v-html="highlightedCode"></code></pre>
    </div>
  </div>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import hljs from 'highlight.js'

const props = defineProps({
  code: { type: String, default: '' },
  language: { type: String, default: 'text' }
})

// 无语言标识时默认 Java；有标识时按映射适配语法，未知标识仍交给 hljs 判断，失败则回退 Java
const LANGUAGE_ALIASES = {
  java: 'java', jav: 'java',
  python: 'python', py: 'python',
  html: 'html', htm: 'html',
  css: 'css',
  javascript: 'javascript', js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
  xml: 'xml', svg: 'xml', xhtml: 'xml'
}

const LANGUAGE_LABELS = {
  java: 'JAVA',
  python: 'PYTHON',
  html: 'HTML',
  css: 'CSS',
  javascript: 'JAVASCRIPT',
  xml: 'XML'
}

const resolveLanguage = (rawLanguage) => {
  const lang = String(rawLanguage || '').trim().toLowerCase()
  if (!lang || lang === 'text' || lang === '代码') return 'java'
  const normalized = LANGUAGE_ALIASES[lang] || lang
  return hljs.getLanguage(normalized) ? normalized : 'java'
}

const language = computed(() => resolveLanguage(props.language))
const languageClass = computed(() => `language-${language.value}`)
const langLabel = computed(() => LANGUAGE_LABELS[language.value] || language.value.toUpperCase())

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[ch]))

// highlight.js 不会给所有变量声明打 token，这里在文本节点上补一层变量标记
const DECLARED_VAR_RE = /(\b(?:[A-Z][\w$]*|int|long|double|float|boolean|char|byte|short)(?:&lt;[\s\S]*?&gt;)?(?:\[\])?\s+)([A-Za-z_$][\w$]*)(?=\s*(?:[=;:,)]))/g

const markDefinedVariables = (html) => html
  .split(/(<[^>]+>)/)
  .map((chunk) => {
    if (!chunk || chunk.startsWith('<')) return chunk
    return chunk.replace(DECLARED_VAR_RE, (_, prefix, name) => `${prefix}<span class="code-defined-var">${name}</span>`)
  })
  .join('')

const highlightedCode = computed(() => {
  const raw = props.code || ''
  try {
    if (language.value !== 'text' && hljs.getLanguage(language.value)) {
      return markDefinedVariables(hljs.highlight(raw, { language: language.value }).value)
    }
    if (raw) return markDefinedVariables(hljs.highlightAuto(raw).value)
  } catch (e) {
    // 高亮失败时回退到转义后的原文
  }
  return markDefinedVariables(escapeHtml(raw))
})

const copied = ref(false)
let copyTimer = null

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(props.code || '')
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (e) {
    copied.value = false
  }
}

onUnmounted(() => clearTimeout(copyTimer))
</script>

<style scoped>
.code-block {
  position: relative;
  background: #2b2b2b;
  border-radius: 8px;
  overflow: hidden;
  margin: 28px 0;
  border: 1px solid #323232;
}

/* IDEA 风格头部 - 类似编辑器标签栏 */
.code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: #3c3f41;
  border-bottom: 1px solid #323232;
}

.code-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* IDEA 文件图标 */
.file-icon {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #6a9955;
  flex-shrink: 0;
}

/* 不同语言的头部标识色 */
.is-java .file-icon {
  background: #CC7832;
}
.is-java .code-lang {
  color: #FFC66D;
}

.is-python .file-icon {
  background: #6897BB;
}
.is-python .code-lang {
  color: #FFC66D;
}

.is-html .file-icon {
  background: #E8BF6A;
}
.is-html .code-lang {
  color: #E8BF6A;
}

.is-css .file-icon {
  background: #9876AA;
}
.is-css .code-lang {
  color: #C586C0;
}

.is-javascript .file-icon {
  background: #FFC66D;
}
.is-javascript .code-lang {
  color: #FFC66D;
}

.is-xml .file-icon {
  background: #6A8759;
}
.is-xml .code-lang {
  color: #6A8759;
}

.code-lang {
  font-size: 0.75rem;
  color: #bbbbbb;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.copy-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  background: transparent;
  border: 1px solid #555;
  border-radius: 4px;
  color: #bbbbbb;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-btn:hover {
  background: #4a4d4f;
  border-color: #888;
  color: #e0e0e0;
}

.copy-btn.copied {
  background: #2a3b2e;
  border-color: #4a8;
  color: #6a9955;
}

/* 代码体 */
.code-body {
  overflow-x: auto;
}

.code-body pre {
  margin: 0;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #4a4a4a #2b2b2b;
}

.code-body pre::-webkit-scrollbar {
  height: 6px;
}
.code-body pre::-webkit-scrollbar-track {
  background: #2b2b2b;
}
.code-body pre::-webkit-scrollbar-thumb {
  background: #4a4a4a;
  border-radius: 3px;
}
.code-body pre::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.code-body code {
  display: block;
  padding: 18px 20px;
  background: #2b2b2b !important;
  border: none !important;
  border-radius: 0;
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 0.875rem;
  color: #a9b7c6 !important;
  line-height: 1.7;
  tab-size: 4;
  word-break: normal;
  overflow-wrap: normal;
}

/* highlight.js - IDEA Darcula 主题 */
.hljs {
  background: transparent !important;
}

/* 关键字（Java: public / private / class / new 等） */
:deep(.hljs-keyword),
:deep(.hljs-selector-tag),
:deep(.hljs-deletion) {
  color: #CC7832;
  font-weight: bold;
}

/* Java 字面量：true / false / null 用蓝色，区别于关键字 */
:deep(.hljs-literal) {
  color: #6897BB;
  font-weight: normal;
}

/* 字符串 */
:deep(.hljs-string),
:deep(.hljs-regexp),
:deep(.hljs-addition),
:deep(.hljs-template-tag),
:deep(.hljs-template-variable) {
  color: #6A8759;
}

/* 注释 */
:deep(.hljs-comment),
:deep(.hljs-quote) {
  color: #808080;
  font-style: italic;
}

/* 数字、布尔 */
:deep(.hljs-number),
:deep(.hljs-link),
:deep(.hljs-symbol),
:deep(.hljs-bullet) {
  color: #6897BB;
}

/* 方法/函数名 */
:deep(.hljs-title.function_),
:deep(.hljs-title) {
  color: #FFC66D;
}

/* 注解/元/装饰器（Java @Override、Python @decorator 等） */
:deep(.hljs-meta),
:deep(.hljs-doctag),
:deep(.hljs-decorator),
:deep(.hljs-meta-keyword) {
  color: #BBB529;
}

/* 类名/类型 */
:deep(.hljs-title.class_),
:deep(.hljs-title.class_.inherited__),
:deep(.hljs-type),
:deep(.hljs-section),
:deep(.hljs-name),
:deep(.hljs-selector-class) {
  color: #A9B7C6;
}

/* 属性（HTML/XML 属性、CSS 属性等） */
:deep(.hljs-attr),
:deep(.hljs-attribute),
:deep(.hljs-property),
:deep(.hljs-selector-attr) {
  color: #9876AA;
}

/* 参数/操作符/标点（Java 代码主体） */
:deep(.hljs-params),
:deep(.hljs-built_in),
:deep(.hljs-operator),
:deep(.hljs-punctuation) {
  color: #A9B7C6;
}

/* 定义的变量用浅蓝区分于普通浅灰代码 */
:deep(.code-defined-var),
:deep(.hljs-variable) {
  color: #9CDCFE;
}

/* 标签 */
:deep(.hljs-tag) {
  color: #E8BF6A;
}

/* 选择器 */
:deep(.hljs-selector-id) {
  color: #FFC66D;
}

:deep(.hljs-selector-pseudo) {
  color: #CC7832;
}

/* 强调 */
:deep(.hljs-strong) {
  font-weight: bold;
}

:deep(.hljs-emphasis) {
  font-style: italic;
}

@media (max-width: 768px) {
  .code-block {
    border-radius: 8px;
    margin: 18px 0;
    overflow-x: auto;
    background: #1e1e1e;
    touch-action: pan-x;
  }

  .code-header {
    padding: 8px 14px;
    font-size: 0.72rem;
  }

  .copy-btn {
    padding: 3px 8px;
    font-size: 0.7rem;
  }

  .code-body code {
    font-size: 0.78rem;
    padding: 12px 14px;
    line-height: 1.65;
  }
}

@media (max-width: 480px) {
  .code-block {
    border-radius: 6px;
    margin: 16px 0;
    overflow-x: auto;
    touch-action: pan-x;
  }

  .code-header {
    padding: 6px 12px;
    font-size: 0.68rem;
  }

  .code-body code {
    font-size: 0.72rem;
    padding: 10px 12px;
    line-height: 1.6;
  }
}
</style>
