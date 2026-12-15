import { copyFileSync } from 'node:fs'

copyFileSync(new URL('../dist/dev.html', import.meta.url), new URL('../index.html', import.meta.url))
