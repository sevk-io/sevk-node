export class LosslessJsonReader {
  static readonly #number = /-?(?:0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/y

  #index = 0

  constructor(private readonly text: string) {}

  read(): unknown {
    const value = this.value()
    this.skipWhitespace()
    if (this.#index !== this.text.length) {
      this.fail()
    }
    return value
  }

  private value(): unknown {
    this.skipWhitespace()
    const char = this.text[this.#index]

    if (char === "{") {
      return this.object()
    }
    if (char === "[") {
      return this.array()
    }
    if (char === "\"") {
      return this.string()
    }
    if (char === "-" || (char !== undefined && char >= "0" && char <= "9")) {
      return this.number()
    }
    for (const [literal, result] of [["true", true], ["false", false], ["null", null]] as const) {
      if (this.text.startsWith(literal, this.#index)) {
        this.#index += literal.length
        return result
      }
    }
    return this.fail()
  }

  private object(): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    this.#index++
    this.skipWhitespace()

    if (this.text[this.#index] === "}") {
      this.#index++
      return result
    }

    while (true) {
      this.skipWhitespace()
      if (this.text[this.#index] !== "\"") {
        this.fail()
      }
      const key = this.string()
      this.skipWhitespace()
      this.expect(":")
      Object.defineProperty(result, key, { value: this.value(), writable: true, enumerable: true, configurable: true })
      this.skipWhitespace()
      if (this.text[this.#index] === "}") {
        this.#index++
        return result
      }
      this.expect(",")
    }
  }

  private array(): unknown[] {
    const result: unknown[] = []
    this.#index++
    this.skipWhitespace()

    if (this.text[this.#index] === "]") {
      this.#index++
      return result
    }

    while (true) {
      result.push(this.value())
      this.skipWhitespace()
      if (this.text[this.#index] === "]") {
        this.#index++
        return result
      }
      this.expect(",")
    }
  }

  private string(): string {
    const start = this.#index
    this.#index++

    while (this.#index < this.text.length) {
      const char = this.text[this.#index]
      if (char === "\\") {
        this.#index += 2
      } else if (char === "\"") {
        this.#index++
        return JSON.parse(this.text.slice(start, this.#index)) as string
      } else {
        this.#index++
      }
    }

    return this.fail()
  }

  private number(): number | bigint {
    const pattern = LosslessJsonReader.#number
    pattern.lastIndex = this.#index
    const match = pattern.exec(this.text)
    if (!match) {
      return this.fail()
    }
    this.#index = pattern.lastIndex

    const value = Number(match[0])
    if (match[1] === undefined && match[2] === undefined && !Number.isSafeInteger(value)) {
      return BigInt(match[0])
    }
    return value
  }

  private skipWhitespace(): void {
    while (this.#index < this.text.length) {
      const char = this.text[this.#index]
      if (char !== " " && char !== "\t" && char !== "\n" && char !== "\r") {
        return
      }
      this.#index++
    }
  }

  private expect(char: string): void {
    if (this.text[this.#index] !== char) {
      this.fail()
    }
    this.#index++
  }

  private fail(): never {
    throw new SyntaxError(`Unexpected token in JSON at position ${this.#index}`)
  }
}
