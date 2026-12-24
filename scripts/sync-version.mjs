// Copies the version from package.json (single source of truth) to the native projects.
// With --bump-build it also sets the Android versionCode and the iOS CURRENT_PROJECT_VERSION
// to the same new build number (highest current value + 1). Used by `npm version`.
import { readFileSync, writeFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const bumpBuild = process.argv.includes('--bump-build')

const targets = [
  {
    file: 'android/app/build.gradle',
    pattern: /versionName ".*"/,
    replacement: `versionName "${version}"`,
    buildPattern: /versionCode (\d+)/g,
    buildReplacement: (next) => `versionCode ${next}`,
  },
  {
    file: 'ios/App/App.xcodeproj/project.pbxproj',
    pattern: /MARKETING_VERSION = [^;]*;/g,
    replacement: `MARKETING_VERSION = ${version};`,
    buildPattern: /CURRENT_PROJECT_VERSION = (\d+);/g,
    buildReplacement: (next) => `CURRENT_PROJECT_VERSION = ${next};`,
  },
]

for (const target of targets) {
  target.content = readFileSync(target.file, 'utf8')
  if (!target.pattern.test(target.content)) throw new Error(`Version entry not found in ${target.file}`)
  target.pattern.lastIndex = 0
  target.content = target.content.replace(target.pattern, target.replacement)
}

let nextBuild
if (bumpBuild) {
  const current = targets.flatMap((t) => {
    const numbers = [...t.content.matchAll(t.buildPattern)].map((m) => Number(m[1]))
    if (!numbers.length) throw new Error(`Build number not found in ${t.file}`)
    return numbers
  })
  nextBuild = Math.max(...current) + 1
}

for (const target of targets) {
  if (bumpBuild) target.content = target.content.replace(target.buildPattern, target.buildReplacement(nextBuild))
  writeFileSync(target.file, target.content)
  console.log(`${target.file} -> ${version}${bumpBuild ? ` (build ${nextBuild})` : ''}`)
}
