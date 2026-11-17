import {marked} from 'marked';
import  markedKatex  from 'marked-katex-extension'


// 解析数学公式
import 'katex/dist/katex.min.css'
// 解析表格
import mermaid from 'mermaid'




marked.use(markedKatex({
  nonStandard: true,
  throwOnError: false
}))

const renderer = new marked.Renderer()
// 判断是否为mermaid,改变html生成.   判断是否为echarts
renderer.code = ({ text, lang }) => {
  if (lang === 'mermaid') {
    return `<div class="mermaid">${text}</div>`
  }

  if (lang === 'echarts') {
    return `<div
      class="echarts"
      style="width: 100%; height: 300px;"
      data-option="${encodeURIComponent(text)}"
    ></div>`
  }

  return `<pre><code>${text}</code></pre>`
}

// 解决上标下标的解析问题
marked.use({
  extensions: [
    {
      name: 'subscript',
      level: 'inline',

      start(src) {
        return src.indexOf('~')
      },

      tokenizer(src) {
        const match = /^~(?!~)([^~\n]+)~(?!~)/.exec(src)

        if (match) {
          return {
            type: 'subscript',
            raw: match[0],
            text: match[1] ?? ''
          }
        }
      },

      renderer(token) {
        return `<sub>${token.text ?? ''}</sub>`
      }
    },
    {
      name: 'superscript',
      level: 'inline',

      start(src) {
        return src.indexOf('^')
      },

      tokenizer(src) {
        const match = /^\^([^^\n]+)\^/.exec(src)

        if (match) {
          return {
            type: 'superscript',
            raw: match[0],
            text: match[1] ?? ''
          }
        }
      },

      renderer(token) {
        return `<sup>${token.text ?? ''}</sup>`
      }
    }
  ]
})

marked.use({ renderer })

mermaid.initialize({
  startOnLoad: false
})


export const renderMarkdown = (content: string): string =>
  marked.parse(content, { breaks: true }) as string;