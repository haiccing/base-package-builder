// A package's files written for a test, { path: text }, read as
// lib/run.js's filesOf's; shared by the tests that read them (not a test
// file).
export function filesFrom (contents) {
  const under = dir => Object.keys(contents).filter(k => !dir || k.startsWith(`${dir}/`)).map(k => dir ? k.slice(dir.length + 1) : k)
  return {
    has: p => p in contents,
    read: p => contents[p],
    dirs: p => [...new Set(under(p).filter(r => r.includes('/')).map(r => r.split('/')[0]))].sort(),
    files: p => under(p).filter(r => !r.includes('/')).sort()
  }
}
