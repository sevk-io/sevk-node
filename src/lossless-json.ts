import { LosslessJsonReader } from "./lossless-json-reader"

const LONG_INTEGER = /\d{16}/
const NUL_RUN = /\u0000+/g

export function parseJson(text: string): unknown {
  if (!LONG_INTEGER.test(text)) {
    return JSON.parse(text)
  }

  return new LosslessJsonReader(text).read()
}

export function stringifyJson(value: unknown): string | undefined {
  let bigints = false
  let longestNulRun = 0
  const measure = (text: string): void => {
    if (text.includes("\u0000")) {
      for (const run of text.match(NUL_RUN) ?? []) {
        longestNulRun = Math.max(longestNulRun, run.length)
      }
    }
  }
  const plain = JSON.stringify(value, (key: string, item: unknown) => {
    measure(key)
    if (typeof item === "string") {
      measure(item)
    }
    if (typeof item === "bigint") {
      bigints = true
      return 0
    }
    return item
  })

  if (!bigints || plain === undefined) {
    return plain
  }

  const marker = "\u0000".repeat(longestNulRun + 1)
  const encoded = JSON.stringify(value, (_key: string, item: unknown) =>
    typeof item === "bigint" ? `${marker}${item.toString()}` : item
  )

  return encoded.replace(new RegExp(`"(?:\\\\u0000){${marker.length}}(-?\\d+)"`, "g"), "$1")
}
