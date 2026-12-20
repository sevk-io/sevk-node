import { hostPrism } from "./prism-host"

if (hostPrism) {
  Object.defineProperty(globalThis, "Prism", hostPrism)
}
