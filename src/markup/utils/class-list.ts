const CLASS_SEPARATOR = /[ \t\n\f\r]+/

export const classList = (attrs: Record<string, string>, builtIn: string[] = []): string => {
  const classes = [...builtIn]

  for (const name of (attrs["class"] ?? "").split(CLASS_SEPARATOR)) {
    if (name && !classes.includes(name)) {
      classes.push(name)
    }
  }

  return classes.join(" ")
}

export const classAttribute = (attrs: Record<string, string>): string => {
  const classes = classList(attrs)

  return classes ? ` class="${classes}"` : ""
}
