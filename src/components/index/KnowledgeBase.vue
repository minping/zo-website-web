<template>
  <div class="knowledge-page">
    <!-- 背景效果 -->
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>
    <!-- 主题背景装饰 -->
    <BgScenery />

    <!-- 导航栏 -->
    <Navbar activeMenu="知识库" />

    <!-- 页面主体：仅思维图画布（无工具栏 / 无画布背景） -->
    <main class="kb-main">
      <MindMap bare />
    </main>
  </div>
</template>

<script setup>
import Navbar from '../component/Navbar.vue'
import BgScenery from '../component/BgScenery.vue'
import MindMap from './MindMap.vue'
</script>

<style scoped>
.knowledge-page {
  position: relative;
  min-height: 100vh;
  /* 顶部留出固定导航栏高度 */
  padding-top: 64px;
  display: flex;
  flex-direction: column;
  color: var(--text-primary);
  background: var(--bg-primary);
}

.bg-glow {
  position: fixed;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  filter: blur(140px);
  opacity: 0.14;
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

.kb-main {
  position: relative;
  z-index: 1;
  flex: 1;
  /* 至少铺满首屏；内容变多时随思维图一起增高，页面正常滚动 */
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: flex-start;
}

/* 思维图横向铺满；高度由节点内容决定，不设上限 */
.kb-main :deep(.mind-map) {
  flex: 1;
  height: auto;
  min-height: 0;
  color: var(--text-primary);
}

/* 覆盖 MindMap 内联写死的节点配色，使其跟随当前主题 */
.kb-main :deep(.mm-node.root) {
  background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end)) !important;
  border-color: var(--border-color);
  box-shadow: 0 10px 26px var(--accent-glow);
}

.kb-main :deep(.mm-node.root .mm-dot) {
  background: var(--accent-secondary);
  box-shadow: 0 0 0 4px var(--accent-glow);
}

.kb-main :deep(.mm-node.branch) {
  border-color: var(--border-color);
}

.kb-main :deep(.mm-count) {
  background: var(--accent-glow);
  color: var(--text-secondary);
}

.kb-main :deep(.mm-node.leaf) {
  background: var(--bg-card) !important;
  color: var(--text-primary) !important;
  border-color: var(--border-color);
  box-shadow: 0 3px 10px var(--accent-glow);
}

.kb-main :deep(.mm-node.leaf:hover) {
  box-shadow: 0 8px 18px var(--accent-glow);
}
</style>
