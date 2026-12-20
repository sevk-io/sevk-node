import { parseAttributes } from "../parser"
import { computeMsoSpacing, parsePadding, pxToPt } from "../mso"
import { findTagEnd, openingTagPattern, replaceSelfClosing } from "../tag-scan"
import { classAttribute } from "../utils/class-list"
import { extractStyleAttributes, styleToString } from "../utils/style-utils"

export const processHeading = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const level = attrs["level"] || "1"
  const style = extractStyleAttributes(attrs)
  if (!style["margin"]) {
    style["margin"] = "0"
  }
  return `<h${level} style="${styleToString(style)}"${classAttribute(attrs)}>${inner}</h${level}>`
}

export const processParagraph = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const style = extractStyleAttributes(attrs)
  if (!style["margin"]) {
    style["margin"] = "0"
  }
  return `<p style="${styleToString(style)}"${classAttribute(attrs)}>${inner}</p>`
}

export const processText = (
  attrs: Record<string, string>,
  inner: string
): string =>
  `<span style="${styleToString(extractStyleAttributes(attrs))}"${classAttribute(attrs)}>${inner}</span>`

export const processLink = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const href = attrs["href"] || "#"
  const target = attrs["target"] || "_blank"
  const style = styleToString(extractStyleAttributes(attrs))
  return `<a href="${href}" target="${target}" style="${style}"${classAttribute(attrs)}>${inner}</a>`
}

export const processButton = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const href = attrs["href"] || "#"
  const style = extractStyleAttributes(attrs)
  const { paddingTop, paddingRight, paddingBottom, paddingLeft } =
    parsePadding(style)

  const textRaise = pxToPt(paddingTop + paddingBottom)
  const { fontWidth: leftFontWidth, spaceCount: leftSpaceCount } =
    computeMsoSpacing(paddingLeft)
  const { fontWidth: rightFontWidth, spaceCount: rightSpaceCount } =
    computeMsoSpacing(paddingRight)

  const buttonStyle: Record<string, string> = {
    "line-height": "100%",
    "text-decoration": "none",
    display: "inline-block",
    "max-width": "100%",
    "mso-padding-alt": "0px",
    ...style,
    "padding-top": `${paddingTop}px`,
    "padding-right": `${paddingRight}px`,
    "padding-bottom": `${paddingBottom}px`,
    "padding-left": `${paddingLeft}px`
  }

  const leftSpaces = "&#8202;".repeat(leftSpaceCount)
  const rightSpaces = "&#8202;".repeat(rightSpaceCount)

  return (
    `<a href="${href}" target="_blank" style="${styleToString(buttonStyle)}"${classAttribute(attrs)}>` +
    `<!--[if mso]><i style="mso-font-width:${Math.round(leftFontWidth * 100)}%;mso-text-raise:${textRaise}" hidden>${leftSpaces}</i><![endif]-->` +
    `<span style="max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px;mso-text-raise:${pxToPt(paddingBottom)}">${inner}</span>` +
    `<!--[if mso]><i style="mso-font-width:${Math.round(rightFontWidth * 100)}%" hidden>${rightSpaces}&#8203;</i><![endif]-->` +
    `</a>`
  )
}

export const processImage = (attrsStr: string, linkable: boolean): string => {
  const attrs = parseAttributes(attrsStr)
  const src = attrs["src"] || ""
  const alt = attrs["alt"] || ""
  const width = attrs["width"]
  const height = attrs["height"]

  const style = extractStyleAttributes(attrs)
  if (!style["vertical-align"]) {
    style["vertical-align"] = "middle"
  }
  if (!style["max-width"]) {
    style["max-width"] = "100%"
  }

  const widthValue = width ? width.replace("px", "") : ""
  const heightValue = height ? height.replace("px", "") : ""
  const widthAttribute = widthValue ? ` width="${widthValue}"` : ""
  const heightAttribute = heightValue ? ` height="${heightValue}"` : ""

  const image = `<img src="${src}" alt="${alt}"${widthAttribute}${heightAttribute} style="${styleToString(style)}"${classAttribute(attrs)} />`

  if (!linkable || !attrs["href"]) {
    return image
  }

  return `<a href="${attrs["href"]}" target="${attrs["target"] || "_blank"}" style="text-decoration:none">${image}</a>`
}

export const processImages = (content: string, linkable: boolean): string =>
  replaceSelfClosing(content, "image", false, (attrsStr) => processImage(attrsStr, linkable))

export const processImagesOutsideAnchors = (content: string): string => {
  const openingPattern = openingTagPattern("a")
  const closingPattern = /<\/a>/gi
  let output = ""
  let lastIndex = 0

  while (true) {
    const openingMatch = openingPattern.exec(content)

    if (!openingMatch) {
      break
    }

    const closingBracket = findTagEnd(content, openingMatch.index + 2)

    if (closingBracket === -1) {
      break
    }

    closingPattern.lastIndex = closingBracket + 1

    const closingMatch = closingPattern.exec(content)
    const end = closingMatch ? closingMatch.index + closingMatch[0].length : content.length

    output += processImages(content.substring(lastIndex, openingMatch.index), true) +
      processImages(content.substring(openingMatch.index, end), false)
    lastIndex = end
    openingPattern.lastIndex = end
  }

  return output + processImages(content.substring(lastIndex), true)
}

export const processDivider = (attrsStr: string): string => {
  const attrs = parseAttributes(attrsStr)
  const style = extractStyleAttributes(attrs)
  return `<hr style="${styleToString(style)}"${classAttribute(attrs)} />`
}

export const processList = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const tag = attrs["type"] === "ordered" ? "ol" : "ul"
  const style = extractStyleAttributes(attrs)
  if (!style["margin"]) {
    style["margin"] = "0"
  }
  if (attrs["list-style-type"]) {
    style["list-style-type"] = attrs["list-style-type"]
  }
  return `<${tag} style="${styleToString(style)}"${classAttribute(attrs)}>${inner}</${tag}>`
}

export const processListItem = (
  attrs: Record<string, string>,
  inner: string
): string => {
  const style = extractStyleAttributes(attrs)
  return `<li style="${styleToString(style)}"${classAttribute(attrs)}>${inner}</li>`
}
