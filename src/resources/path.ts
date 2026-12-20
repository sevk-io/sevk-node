export function path(
  strings: TemplateStringsArray,
  ...segments: string[]
): string {
  for (const segment of segments as unknown[]) {
    if (segment === "" || segment === undefined || segment === null) {
      throw new TypeError("Path parameter must not be empty")
    }
    if (typeof segment !== "string") {
      throw new TypeError("Path parameter must be a string")
    }
  }

  return strings.reduce(
    (result, part, index) => result + encodeURIComponent(segments[index - 1]) + part
  )
}
