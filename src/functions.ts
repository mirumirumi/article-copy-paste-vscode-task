export const readStdin = async (): Promise<string> => {
  const buf: Array<Uint8Array> = []
  for await (const chunk of process.stdin) {
    buf.push(chunk)
  }
  return Buffer.concat(buf).toString("utf8").replace(/\r\n?/g, "\n")
}

export const isBullet = (line: string): boolean => {
  return /^(\s*)-\s+.+$/.test(line)
}

export const levelOf = (line: string): number => {
  const TAB_SPACE = 4
  const match = line.match(/^(\s*)-\s+/)
  const spaces = (match?.[1] ?? "").replace(/\t/g, "  ").length
  return Math.floor(spaces / TAB_SPACE)
}

export const applyInline = (text: string): string => {
  const withLink = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => {
    const external =
      !href.startsWith("/") &&
      !href.startsWith("#") &&
      !/^https?:\/\/([^.]+\.)?mirumi\.me(\/|$)/iu.test(href)
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : ""
    return `<a href="${href}"${attrs}>${label}</a>`
  })
  return withLink.replace(/`([^`]+)`/g, "<code>$1</code>")
}
