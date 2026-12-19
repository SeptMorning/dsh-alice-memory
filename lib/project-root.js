import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const PROJECT_FOLDER = '.deepseek-harness'

/** Use the nearest enclosing git or .deepseek-harness directory as the project root. */
export function resolveProjectRoot(cwd) {
  if (typeof cwd !== 'string' || cwd === '') return undefined
  let directory = resolve(cwd)
  for (;;) {
    if (existsSync(join(directory, '.git')) || existsSync(join(directory, PROJECT_FOLDER))) {
      return directory
    }
    const parent = dirname(directory)
    if (parent === directory) return resolve(cwd)
    directory = parent
  }
}
