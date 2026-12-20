import { decodeHtmlEntities } from "./utils/html-utils"

const MAX_EACH_ITEMS = 1000
const MAX_EACH_OUTPUT = 2_000_000
const MAX_TEMPLATE_WORK = 20_000_000
const MAX_IF_ITERATIONS = 2000
const DIRECTIVE_TEXT = String.raw`(?!%\})([^%{]*(?:(?:%(?!\})|\{(?!%(?!\})))[^%{]*)*)%\}`
const IF_PATTERN = new RegExp(String.raw`\{%#if\s+${DIRECTIVE_TEXT}((?:(?!\{%#if\s)[\s\S])*?)\{%\/if%\}`)
const FALLBACK_PATTERN = new RegExp(String.raw`\{%(\w+)\s*\?\?${DIRECTIVE_TEXT}`, "g")
const JSON_TOKEN = /"(?:[^"\\]|\\[\s\S])*"|-?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/g
const EXACT_INTEGER = /^\0(-?[0-9]+)$/

const ownValue = (source: unknown, name: string): unknown => {
  if (typeof source === "string" || Array.isArray(source)) {
    return name === "length" ? source.length : undefined
  }
  if (
    source !== null &&
    typeof source === "object" &&
    Object.prototype.hasOwnProperty.call(source, name)
  ) {
    return (source as Record<string, unknown>)[name]
  }
  return undefined
}

const isUnsafeInteger = (token: string): boolean =>
  /^-?[0-9]+$/.test(token) && !Number.isSafeInteger(Number(token))

const parseConfig = (source: string): unknown => JSON.parse(
  source.replace(JSON_TOKEN, (token) => isUnsafeInteger(token) ? `"\\u0000${token}"` : token),
  (_, value: unknown) => {
    const exact = typeof value === "string" ? EXACT_INTEGER.exec(value)?.[1] : undefined

    return exact !== undefined && isUnsafeInteger(exact) ? BigInt(exact) : value
  }
)

const isTruthy = (val: unknown): boolean => {
  if (
    val === undefined ||
    val === null ||
    val === "" ||
    val === false ||
    val === 0
  )
    return false
  if (Array.isArray(val) && val.length === 0) {
    return false
  }
  return true
}

const splitOutsideQuotes = (expr: string, operator: string): string[] => {
  const parts: string[] = []
  let quoted = false
  let start = 0
  let index = 0

  while (index < expr.length) {
    if (expr[index] === '"') {
      quoted = !quoted
    } else if (!quoted && expr.startsWith(operator, index)) {
      parts.push(expr.substring(start, index))
      index += operator.length
      start = index
      continue
    }

    index++
  }

  parts.push(expr.substring(start))

  return parts
}

const evaluateCondition = (
  expr: string,
  config: Record<string, unknown>
): boolean => {
  const trimmed = expr.trim()
  const alternatives = splitOutsideQuotes(trimmed, "||")

  if (alternatives.length > 1) {
    return alternatives.some((part) => evaluateCondition(part, config))
  }

  const terms = splitOutsideQuotes(trimmed, "&&")

  if (terms.length > 1) {
    return terms.every((part) => evaluateCondition(part, config))
  }

  const eqMatch = trimmed.match(/^(\w+)\s*==\s*"([^"]*)"$/)
  if (eqMatch) {
    return String(ownValue(config, eqMatch[1]) ?? "") === eqMatch[2]
  }

  const neqMatch = trimmed.match(/^(\w+)\s*!=\s*"([^"]*)"$/)
  if (neqMatch) {
    return String(ownValue(config, neqMatch[1]) ?? "") !== neqMatch[2]
  }

  return isTruthy(ownValue(config, trimmed))
}

const tooComplex = (): Error => new Error("Email markup is too complex to render")
const outputExceeded = (): Error => new Error("Email block exceeds the maximum template output size")

export const renderTemplate = (
  template: string,
  config: Record<string, unknown>
): string => {
  let result = template
  let rendered = 0

  let prev = ""
  let ifIterations = 0
  let ifWork = 0
  while (prev !== result && ifIterations++ < MAX_IF_ITERATIONS) {
    ifWork += result.length
    if (ifWork > MAX_TEMPLATE_WORK) {
      throw tooComplex()
    }

    prev = result
    result = result.replace(
      IF_PATTERN,
      (_, condition, body) => {
        const condResult = evaluateCondition(condition, config)
        const elseIdx = body.indexOf("{%else%}")
        const trueBranch = elseIdx >= 0 ? body.slice(0, elseIdx) : body
        const falseBranch = elseIdx >= 0 ? body.slice(elseIdx + 8) : ""
        return condResult ? trueBranch : falseBranch
      }
    )
  }

  if (result.includes("{%/each%}")) {
    const openRe = /\{%#each\s+(\w+)(?:\s+as\s+(\w+))?%\}/g
    let out = ""
    let from = 0
    let eachWork = 0

    while (from <= result.length) {
      openRe.lastIndex = from
      const om = openRe.exec(result)
      if (!om) {
        out += result.substring(from)
        break
      }

      const bodyStart = openRe.lastIndex
      const closeIdx = result.indexOf("{%/each%}", bodyStart)
      if (closeIdx === -1) {
        out += result.substring(from)
        break
      }

      out += result.substring(from, om.index)
      const arr = ownValue(config, om[1])

      if (Array.isArray(arr) && arr.length > 0) {
        if (arr.length > MAX_EACH_ITEMS) {
          throw new Error(`Email block exceeds the maximum of ${MAX_EACH_ITEMS} loop items`)
        }

        const itemName = om[2] || "this"
        const itemRe = new RegExp(`\\{%${itemName}\\.(\\w+)%\\}`, "g")
        const body = result.substring(bodyStart, closeIdx)
        const parts: string[] = []

        for (const item of arr) {
          eachWork += body.length + 16
          if (eachWork > MAX_TEMPLATE_WORK) {
            throw tooComplex()
          }

          let itemOut = 0
          const chargeItem = (value: string): string => {
            if (rendered + itemOut + value.length > MAX_EACH_OUTPUT) {
              throw outputExceeded()
            }
            itemOut += value.length
            return value
          }
          const itemResult = body
            .replace(itemRe, (__: string, prop: string) =>
              chargeItem(String(ownValue(item, prop) ?? ""))
            )
            .replace(/\{%(\w+)%\}/g, (__: string, key: string) =>
              chargeItem(String(ownValue(config, key) ?? ""))
            )

          parts.push(itemResult)
          rendered += itemResult.length
          if (rendered > MAX_EACH_OUTPUT) {
            throw outputExceeded()
          }
        }

        out += parts.join("")
      }

      from = closeIdx + 9
    }

    result = out
  }

  const charge = (value: string): string => {
    if (rendered + value.length > MAX_EACH_OUTPUT) {
      throw outputExceeded()
    }
    rendered += value.length
    return value
  }

  result = result.replace(
    FALLBACK_PATTERN,
    (_, key, fallback) => {
      const val = ownValue(config, key)
      if (val !== undefined && val !== null && val !== "") {
        return charge(String(val))
      }
      return charge(fallback.trim())
    }
  )

  result = result.replace(/\{%(\w+)%\}/g, (_, key) => charge(String(ownValue(config, key) ?? "")))

  return result
}

export const processBlockTag = (
  attrs: Record<string, string>,
  inner?: string
): string => {
  const template = inner?.trim() || attrs["template"]
  if (!template) {
    return ""
  }

  const configStr = decodeHtmlEntities(attrs["config"] || "{}")
  let parsed: unknown
  try {
    parsed = parseConfig(configStr)
  } catch {
    try {
      parsed = parseConfig(configStr.replace(/'/g, '"'))
    } catch {
      parsed = {}
    }
  }
  const config =
    parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {}

  return renderTemplate(template, config)
}
