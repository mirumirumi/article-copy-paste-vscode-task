// @ts-nocheck

/**
 * できること：
 * - 箇条書き（ネストあり）のパース
 *   - 数字リストはないけど別にいいか
 * - `xxx` -> <code>xxx</code>
 */

const TAB_SPACE = 4

const buf: Uint8Array[] = []
for await (const chunk of process.stdin) buf.push(chunk)
let text = Buffer.concat(buf).toString("utf8").replace(/\r\n?/g, "\n")

const lines = text.split("\n")
const out: string[] = []

const isBullet = (s: string) => {
  return /^(\s*)-\s+.+$/.test(s)
}
const levelOf = (s: string) => {
  const m = s.match(/^(\s*)-\s+/)
  const spaces = (m?.[1] ?? "").replace(/\t/g, "  ").length
  return Math.floor(spaces / TAB_SPACE)
}

let i = 0
while (i < lines.length) {
  if (!isBullet(lines[i])) {
    out.push(lines[i++])
    continue
  }

  const start = i
  while (i < lines.length && isBullet(lines[i])) i++
  const block = lines.slice(start, i)

  let curr = 0
  const html: string[] = []
  for (const ln of block) {
    const lvl = levelOf(ln)
    const item = ln.replace(/^(\s*)-\s+/, "").trimEnd()

    while (curr > lvl + 1) {
      html.push("</li></ul>")
      curr--
    }
    if (curr === lvl + 1) html.push("</li><li>")
    while (curr < lvl + 1) {
      html.push("<ul><li>")
      curr++
    }

    html.push(item)
  }
  while (curr > 0) {
    html.push("</li></ul>")
    curr--
  }

  out.push(html.join(""))
}

let result = out.join("\n")
result = result.replace(/`([^`]+)`/g, "<code>$1</code>")
result = result.replace(/\s+$/u, "") + "\n"

process.stdout.write(result)
