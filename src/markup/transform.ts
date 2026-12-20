import { processBlockTag } from "./blocks"
import {
  MAX_RENDER_OUTPUT,
  assertMarkupDepth,
  chargeScanWork,
  type RenderBudget
} from "./limits"
import { processListItems } from "./list-items"
import { processTag, parseAttributes } from "./parser"
import {
  processButton,
  processDivider,
  processHeading,
  processImages,
  processImagesOutsideAnchors,
  processLink,
  processList,
  processParagraph,
  processText
} from "./processors/content"
import {
  processColumn,
  processContainer,
  processRow,
  processSection
} from "./processors/layout"
import { processCodeBlock } from "./syntax"
import {
  type HeldCodeBlock,
  holdCodeBlocks,
  releaseCodeBlocks,
  replaceSelfClosing
} from "./tag-scan"

export interface ProcessedMarkup {
  html: string
  gapStyles: string
}

export const processMarkup = (content: string, held: HeldCodeBlock[]): ProcessedMarkup => {
  assertMarkupDepth(content)
  let result = content
  const gapStyles: string[] = []
  const rowCounter = { value: 0 }
  const budget: RenderBudget = { scanWork: 0, codeblockBytes: 0 }
  const written = (value: string): string => releaseCodeBlocks(value, held, (block) => block.source)
  const expandBlock = (attrs: Record<string, string>, inner?: string): string =>
    holdCodeBlocks(
      processBlockTag(
        { template: written(attrs["template"] ?? ""), config: written(attrs["config"] ?? "") },
        inner === undefined ? undefined : written(inner)
      ),
      held
    )

  result = processTag(result, "block", expandBlock, budget, true)
  result = replaceSelfClosing(result, "block", true, (attrsStr) =>
    expandBlock(parseAttributes(attrsStr, true))
  )
  assertMarkupDepth(result)

  result = result.replace(/<link([ \t\n\r\f]+(?:[\w-]+=(?:"[^"]*"|'[^']*')\s+)*)href=/gi, "<sevk-link$1href=")
  result = result.replace(/<\/link>/gi, "</sevk-link>")

  result = processTag(result, "section", processSection, budget)
  result = processTag(result, "column", processColumn, budget)
  result = processTag(result, "row", (attrs, inner) =>
    processRow(attrs, inner, rowCounter, gapStyles), budget
  )
  result = result.replace(/class="sevk-column\x7F([ "])/g, 'class="sevk-column$1')
  result = processTag(result, "container", processContainer, budget)

  result = processTag(result, "heading", processHeading, budget)
  result = processTag(result, "paragraph", processParagraph, budget)
  result = processTag(result, "text", processText, budget)
  result = processTag(result, "button", (attrs, inner) => processButton(attrs, processImages(inner, false)), budget)
  result = processTag(result, "sevk-link", (attrs, inner) => processLink(attrs, processImages(inner, false)), budget)

  result = processImagesOutsideAnchors(result)
  result = result.replace(/<\/image>/gi, "")
  result = replaceSelfClosing(result, "divider", false, processDivider)
  result = result.replace(/<\/divider>/gi, "")

  result = processTag(result, "list", processList, budget)
  result = processListItems(result, budget)
  chargeScanWork(budget, result.length)
  result = releaseCodeBlocks(result, held, (block, length) => {
    const html = processCodeBlock(parseAttributes(block.attributes), block.code, budget)

    if (length + html.length > MAX_RENDER_OUTPUT) {
      throw new Error(`Email markup expands beyond the maximum size of ${MAX_RENDER_OUTPUT} bytes`)
    }

    return html
  })

  result = result.replace(
    /<\/(?:container|section|row|column|heading|paragraph|text|button|sevk-link)>/gi,
    ""
  )

  for (const tag of ["sevk-email", "sevk-body", "email", "mail", "body"]) {
    result = replaceSelfClosing(result, tag, false, () => "")
    result = result.replace(new RegExp(`</${tag}>`, "gi"), "")
  }

  return {
    html: result.trim(),
    gapStyles:
      gapStyles.length > 0
        ? `@media only screen and (max-width:479px){${written(gapStyles.join(""))}}`
        : ""
  }
}
