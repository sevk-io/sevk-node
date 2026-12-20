export interface HeldCodeBlock {
  source: string
  attributes: string
  code: string
}

export const findTagEnd = (source: string, from: number): number => {
  let quote = 0

  for (let index = from; index < source.length; index++) {
    const code = source.charCodeAt(index)

    if (quote !== 0) {
      if (code === 60) {
        break
      }

      if (code === quote) {
        quote = 0
      }
    } else if ((code === 34 || code === 39) && source.charCodeAt(index - 1) === 61) {
      quote = code
    } else if (code === 62) {
      return index
    }
  }

  return source.indexOf(">", from)
}

export const openingTagPattern = (tag: string): RegExp =>
  new RegExp(`<${tag}(?=[ \\t\\n\\r\\f/>])`, "gi")

export const holdCodeBlocks = (text: string, held: HeldCodeBlock[]): string => {
  const openingPattern = openingTagPattern("codeblock")
  const closingPattern = /<\/codeblock>/gi
  let output = ""
  let lastIndex = 0

  while (true) {
    const openingMatch = openingPattern.exec(text)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(text, openingMatch.index + 10)

    if (closingBracket === -1) {
      break
    }

    closingPattern.lastIndex = closingBracket + 1

    const closingMatch = closingPattern.exec(text)

    if (!closingMatch) {
      break
    }

    const end = closingMatch.index + closingMatch[0].length

    output += `${text.substring(lastIndex, openingMatch.index).replace(/\x7F/g, "\x7F\x7F")}\x7F${held.length}\x7F`
    held.push({
      source: text.substring(openingMatch.index, end),
      attributes: text.substring(openingMatch.index + 10, closingBracket),
      code: text.substring(closingBracket + 1, closingMatch.index)
    })
    lastIndex = end
    openingPattern.lastIndex = end
  }

  return output + text.substring(lastIndex).replace(/\x7F/g, "\x7F\x7F")
}

export const releaseCodeBlocks = (
  text: string,
  held: HeldCodeBlock[],
  render: (block: HeldCodeBlock, length: number) => string
): string => {
  let output = ""
  let lastIndex = 0

  for (const match of text.matchAll(/\x7F(?:\x7F|([0-9]+)\x7F)/g)) {
    const block = match[1] === undefined ? undefined : held[Number(match[1])]

    output += text.substring(lastIndex, match.index)
    output += match[1] === undefined ? "\x7F" : block ? render(block, output.length) : match[0]
    lastIndex = match.index + match[0].length
  }

  return output + text.substring(lastIndex)
}

export const replaceSelfClosing = (
  source: string,
  tag: string,
  selfCloseOnly: boolean,
  processor: (attributes: string) => string
): string => {
  const openPattern = openingTagPattern(tag)
  const tagNameLength = tag.length + 1
  let output = ""
  let lastIndex = 0

  while (true) {
    const openingMatch = openPattern.exec(source)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(source, openingMatch.index + tagNameLength)

    if (closingBracket === -1) {
      break
    }

    openPattern.lastIndex = closingBracket + 1

    if (selfCloseOnly && source.charCodeAt(closingBracket - 1) !== 47) {
      continue
    }

    const attributesEnd = selfCloseOnly ? closingBracket - 1 : closingBracket
    const attributes = source.substring(openingMatch.index + tagNameLength, attributesEnd)

    output += source.substring(lastIndex, openingMatch.index) + processor(attributes)
    lastIndex = closingBracket + 1
  }

  return output + source.substring(lastIndex)
}

export const getFirstTagContent = (source: string, tag: string): string | null => {
  const openingMatch = openingTagPattern(tag).exec(source)

  if (!openingMatch) {
    return null
  }

  const closingBracket = findTagEnd(source, openingMatch.index + tag.length + 1)

  if (closingBracket === -1) {
    return null
  }

  const closingPattern = new RegExp(`</${tag}>`, "gi")
  closingPattern.lastIndex = closingBracket + 1
  const closingMatch = closingPattern.exec(source)

  if (!closingMatch) {
    return null
  }

  return source.substring(closingBracket + 1, closingMatch.index)
}

export const getAllTagContents = (source: string, tag: string): string[] => {
  const openingPattern = openingTagPattern(tag)
  const closingPattern = new RegExp(`</${tag}>`, "gi")
  const contents: string[] = []

  while (true) {
    const openingMatch = openingPattern.exec(source)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(source, openingMatch.index + tag.length + 1)

    if (closingBracket === -1) {
      break
    }

    closingPattern.lastIndex = closingBracket + 1
    const closingMatch = closingPattern.exec(source)

    if (!closingMatch) {
      break
    }

    contents.push(source.substring(closingBracket + 1, closingMatch.index))
    openingPattern.lastIndex = closingMatch.index + closingMatch[0].length
  }

  return contents
}

export const stripTagPairs = (source: string, tag: string): string => {
  const openingPattern = openingTagPattern(tag)
  const closingPattern = new RegExp(`</${tag}>`, "gi")
  let output = ""
  let lastIndex = 0

  while (true) {
    const openingMatch = openingPattern.exec(source)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(source, openingMatch.index + tag.length + 1)

    if (closingBracket === -1) {
      break
    }

    closingPattern.lastIndex = closingBracket + 1
    const closingMatch = closingPattern.exec(source)

    if (!closingMatch) {
      break
    }

    output += source.substring(lastIndex, openingMatch.index)
    lastIndex = closingMatch.index + closingMatch[0].length
    openingPattern.lastIndex = lastIndex
  }

  return output + source.substring(lastIndex)
}

export const getTagAttributes = (source: string, tag: string): string[] => {
  const openingPattern = openingTagPattern(tag)
  const attributes: string[] = []

  while (true) {
    const openingMatch = openingPattern.exec(source)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(source, openingMatch.index + tag.length + 1)

    if (closingBracket === -1) {
      break
    }

    attributes.push(source.substring(openingMatch.index + tag.length + 1, closingBracket))
    openingPattern.lastIndex = closingBracket + 1
  }

  return attributes
}

export const findHiddenPreviewDiv = (html: string): { inner: string, full: string } | null => {
  const openingPattern = openingTagPattern("div")
  const closingPattern = /<\/div>/gi

  while (true) {
    const openingMatch = openingPattern.exec(html)

    if (!openingMatch) {
      return null
    }

    const closingBracket = findTagEnd(html, openingMatch.index + 4)

    if (closingBracket === -1) {
      return null
    }

    const openingTag = html.substring(openingMatch.index, closingBracket + 1)

    if (/style=["'][^"']*display:\s*none/i.test(openingTag)) {
      closingPattern.lastIndex = closingBracket + 1
      const closingMatch = closingPattern.exec(html)

      if (!closingMatch) {
        return null
      }

      return {
        inner: html.substring(closingBracket + 1, closingMatch.index),
        full: html.substring(openingMatch.index, closingMatch.index + closingMatch[0].length)
      }
    }

    openingPattern.lastIndex = closingBracket + 1
  }
}
