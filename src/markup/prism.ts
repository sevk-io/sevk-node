import "./prism-host"
import Prism from "prismjs"

// prism component scripts register into the free prism global, so it must point at this copy until prism-restore puts a host's own back.
;(globalThis as { Prism?: typeof Prism }).Prism = Prism

export { Prism }
