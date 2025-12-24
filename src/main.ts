/**
 * できること：
 * - 箇条書き（ネストあり）のパース
 *   - 数字リストはないけど別にいいか
 * - `xxx` -> <code>xxx</code>
 * - ```ts xxx ``` -> <pre class="ts"><code>xxx</code></pre>
 * - [text](url) -> <a href="url">text</a>（外部ドメインは `target="_blank" rel="noopener noreferrer"` つき）
 */

import { applyInline, isBullet, levelOf, readStdin } from "./functions"

const main = async () => {
  const text = await readStdin()
  const lines = text.split("\n")
  const out: Array<string> = []

  const isCodeFence = (line: string): string | null => {
    const match = line.match(/^```(\S*)\s*$/)
    if (match === null) {
      return null
    }
    return match[1] ?? ""
  }

  const collectBulletBlock = (start: number): { block: Array<string>; next: number } => {
    let end = start
    while (end < lines.length) {
      const line = lines[end]
      if (line === undefined || !isBullet(line)) {
        break
      }
      end++
    }
    return { block: lines.slice(start, end), next: end }
  }

  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    if (line === undefined) {
      break
    }

    const lang = isCodeFence(line)
    if (lang !== null) {
      let end = index + 1
      while (end < lines.length && lines[end] !== "```") {
        end++
      }
      const content = lines.slice(index + 1, end).join("\n")
      out.push(`<pre class="${lang}"><code>\n${content}\n</code></pre>`)
      index = end + 1
      continue
    }

    if (!isBullet(line)) {
      out.push(applyInline(line))
      index++
      continue
    }

    const { block, next } = collectBulletBlock(index)
    out.push(applyInline(toListHtml(block)))
    index = next
  }

  const result = out.join("\n").replace(/\s+$/u, "")

  process.stdout.write(`${result}\n`)
}

const toListHtml = (block: Array<string>): string => {
  let current = 0
  const html: Array<string> = []

  for (const line of block) {
    const level = levelOf(line)
    const item = line.replace(/^(\s*)-\s+/, "").trimEnd()

    while (level + 1 < current) {
      html.push("</li></ul>")
      current--
    }
    if (level + 1 === current) {
      html.push("</li><li>")
    }
    while (current < level + 1) {
      html.push("<ul><li>")
      current++
    }

    html.push(item)
  }

  while (0 < current) {
    html.push("</li></ul>")
    current--
  }

  return html.join("")
}

await main()
