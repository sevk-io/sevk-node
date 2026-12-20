export const decodeHtmlEntities = (value: string): string =>
  value.replace(
    /&(?:amp|quot|apos|lt|gt|#39|#x27|#34|#x22);/gi,
    entity => {
      switch (entity.toLowerCase()) {
        case "&amp;": return "&"
        case "&quot;":
        case "&#34;":
        case "&#x22;": return '"'
        case "&apos;":
        case "&#39;":
        case "&#x27;": return "'"
        case "&lt;": return "<"
        case "&gt;": return ">"
        default: return entity
      }
    }
  )
