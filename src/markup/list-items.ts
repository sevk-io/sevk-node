import { MAX_RENDER_OUTPUT, chargeScanWork, type RenderBudget } from "./limits"
import { parseAttributes } from "./parser"
import { processListItem } from "./processors/content"
import { findTagEnd } from "./tag-scan"

interface OpenListItem {
  tag: string
  attrs: string
  parts: string[]
}

export const processListItems = (content: string, budget: RenderBudget): string => {
  chargeScanWork(budget, content.length)

  const boundary = /<li(?=[ \t\n\r\f/>])|<\/li>/gi
  const open: OpenListItem[] = []
  let parts: string[] = []
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = boundary.exec(content)) !== null) {
    if (match[0].length === 3) {
      const closingBracket = findTagEnd(content, match.index + 3)

      if (closingBracket === -1) {
        break
      }

      parts.push(content.substring(cursor, match.index))
      open.push({
        tag: content.substring(match.index, closingBracket + 1),
        attrs: content.substring(match.index + 3, closingBracket),
        parts
      })
      parts = []
      cursor = closingBracket + 1
      boundary.lastIndex = cursor
      continue
    }

    const item = open.pop()

    if (!item) {
      continue
    }

    parts.push(content.substring(cursor, match.index))
    item.parts.push(processListItem(parseAttributes(item.attrs), parts.join("")))
    parts = item.parts
    cursor = match.index + 5
  }

  parts.push(content.substring(cursor))

  for (let item = open.pop(); item; item = open.pop()) {
    item.parts.push(item.tag, parts.join(""))
    parts = item.parts
  }

  const result = parts.join("")

  if (result.length > MAX_RENDER_OUTPUT) {
    throw new Error(`Email markup expands beyond the maximum size of ${MAX_RENDER_OUTPUT} bytes`)
  }

  return result
}
