import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const dataPath = fileURLToPath(new URL('../../data/db.json', import.meta.url))

export async function readStore() {
  const contents = await readFile(dataPath, 'utf8')
  return JSON.parse(contents.replace(/^\uFEFF/, ''))
}

export async function writeStore(data) {
  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
}
