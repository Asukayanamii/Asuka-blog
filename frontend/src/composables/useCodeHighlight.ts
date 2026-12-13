import type { HighlighterCore } from 'shiki/core'

const LANG_ALIAS: Record<string, string> = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  sh: 'bash',
  zsh: 'bash',
  shell: 'bash',
  yml: 'yaml',
  md: 'markdown',
  'c++': 'cpp',
  c: 'cpp',
  docker: 'dockerfile',
  text: 'plaintext',
  txt: 'plaintext',
}

let highlighterPromise: Promise<HighlighterCore> | null = null

async function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
      ])

      const [
        themeDark,
        themeLight,
        langJs,
        langTs,
        langVue,
        langHtml,
        langCss,
        langJson,
        langPy,
        langJava,
        langCpp,
        langBash,
        langSql,
        langYaml,
        langGlsl,
      ] = await Promise.all([
        import('shiki/themes/vitesse-dark.mjs'),
        import('shiki/themes/github-light.mjs'),
        import('shiki/langs/javascript.mjs'),
        import('shiki/langs/typescript.mjs'),
        import('shiki/langs/vue.mjs'),
        import('shiki/langs/html.mjs'),
        import('shiki/langs/css.mjs'),
        import('shiki/langs/json.mjs'),
        import('shiki/langs/python.mjs'),
        import('shiki/langs/java.mjs'),
        import('shiki/langs/cpp.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/sql.mjs'),
        import('shiki/langs/yaml.mjs'),
        import('shiki/langs/glsl.mjs'),
      ])

      return createHighlighterCore({
        themes: [themeDark.default, themeLight.default],
        langs: [
          langJs.default,
          langTs.default,
          langVue.default,
          langHtml.default,
          langCss.default,
          langJson.default,
          langPy.default,
          langJava.default,
          langCpp.default,
          langBash.default,
          langSql.default,
          langYaml.default,
          langGlsl.default,
        ],
        engine: createJavaScriptRegexEngine(),
      })
    })()
  }
  return highlighterPromise
}

function detectLanguage(codeEl: HTMLElement): string {
  const classes = Array.from(codeEl.classList)
  for (const cls of classes) {
    const match = cls.match(/^(?:language|lang)-([a-zA-Z0-9+#-]+)$/)
    if (match) {
      const raw = match[1].toLowerCase()
      return LANG_ALIAS[raw] || raw
    }
  }
  return 'plaintext'
}

function wrapWithToolbar(pre: HTMLElement, lang: string, rawCode: string) {
  let wrapper = pre.parentElement
  if (!wrapper || !wrapper.classList.contains('eva-code-block')) {
    wrapper = document.createElement('div')
    wrapper.className = 'eva-code-block'
    pre.parentNode?.insertBefore(wrapper, pre)

    const toolbar = document.createElement('div')
    toolbar.className = 'eva-code-toolbar'

    const langBadge = document.createElement('span')
    langBadge.className = 'eva-code-lang'
    langBadge.textContent = lang === 'plaintext' ? 'CODE' : lang.toUpperCase()

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'eva-code-copy'
    copyBtn.textContent = 'COPY'
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(rawCode)
        copyBtn.textContent = 'COPIED ✓'
        copyBtn.classList.add('copied')
        window.setTimeout(() => {
          copyBtn.textContent = 'COPY'
          copyBtn.classList.remove('copied')
        }, 1800)
      } catch {
        copyBtn.textContent = 'FAILED'
      }
    })

    toolbar.append(langBadge, copyBtn)
    wrapper.append(toolbar, pre)
  }
}

export async function enhanceArticleCodeBlocks(
  container: HTMLElement | null,
  isDark: boolean,
): Promise<void> {
  if (!container) return
  const preList = Array.from(container.querySelectorAll('pre'))
  if (preList.length === 0) return

  let highlighter: HighlighterCore | null = null
  try {
    highlighter = await getHighlighter()
  } catch (err) {
    console.warn('Shiki lazy load failed, using plain code styling', err)
  }

  const theme = isDark ? 'vitesse-dark' : 'github-light'

  for (const pre of preList) {
    const codeEl = pre.querySelector('code')
    if (!codeEl) continue

    const rawCode = pre.dataset.rawCode ?? codeEl.textContent ?? ''
    const lang = pre.dataset.codeLang ?? detectLanguage(codeEl)
    pre.dataset.rawCode = rawCode
    pre.dataset.codeLang = lang

    wrapWithToolbar(pre, lang, rawCode)

    if (highlighter) {
      const loadedLangs = highlighter.getLoadedLanguages()
      const resolvedLang = loadedLangs.includes(lang) ? lang : 'text'
      try {
        const html = highlighter.codeToHtml(rawCode, { lang: resolvedLang, theme })
        const temp = document.createElement('div')
        temp.innerHTML = html
        const renderedPre = temp.querySelector('pre')
        if (renderedPre) {
          pre.innerHTML = renderedPre.innerHTML
          pre.className = renderedPre.className
        }
      } catch {
        // leave plain code intact
      }
    }
  }
}
