import { defineConfig } from 'vitepress'
import { generatedNav, generatedSidebar } from './sidebar.mts'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'zh-CN',
  title: 'Frontend Knowledge Base',
  description: 'Frontend Knowledge Base for Banzaza.',
  srcExclude: ['**/README.md', 'api-examples.md', 'markdown-examples.md'],
  markdown: {
    // 文档里大量提及 HTML 标签，关闭原始 HTML 解析避免 Vue 编译报错
    html: false,
    config(md) {
      // 行内代码中的 `{{ ... }}`（如 React 的 `style={{ color: 'red' }}`）不作为 Vue 插值解析
      const defaultCodeInline = md.renderer.rules.code_inline
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        token.attrSet('v-pre', '')
        return defaultCodeInline
          ? defaultCodeInline(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }
    },
  },
  themeConfig: {
    nav: generatedNav,
    sidebar: generatedSidebar,
    search: {
      provider: 'local',
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    outline: {
      label: '页面导航',
    },
  },
})
