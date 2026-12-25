// A process that logs to a file, then exits at once: its entries' name, how many.
import process from 'bare-process'
import { log, attach, toFile } from '../../index.js'
const [path, who, count] = process.argv.slice(2)
attach('headline', toFile(path))
for (let i = 0; i < Number(count); i++) log({ who, i, filler: 'x'.repeat(i * 10) })
process.exit()
