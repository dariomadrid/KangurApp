// Copies the version from package.json (single source of truth) to the native projects.
import { readFileSync, writeFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))

const targets = [
  {
    file: 'android/app/build.gradle',
    pattern: /versionName ".*"/,
    replacement: `versionName "${version}"`,
  },
  {
    file: 'ios/App/App.xcodeproj/project.pbxproj',
    pattern: /MARKETING_VERSION = [^;]*;/g,
    replacement: `MARKETING_VERSION = ${version};`,
  },
]

for (const { file, pattern, replacement } of targets) {
  const content = readFileSync(file, 'utf8')
  if (!pattern.test(content)) throw new Error(`Version entry not found in ${file}`)
  pattern.lastIndex = 0
  writeFileSync(file, content.replace(pattern, replacement))
  console.log(`${file} -> ${version}`)
}
