// Lowercase and strip Vietnamese accents, so "dien thoai" finds "Điện thoại".
const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

const words = (s: string) => normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

function editDistance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[b.length]
}

function isSubsequence(needle: string, hay: string) {
  let i = 0
  for (const c of hay) if (c === needle[i]) i++
  return i === needle.length
}

function tokenScore(token: string, nameWords: string[], joined: string) {
  let best = 0
  for (const w of nameWords) {
    if (w.startsWith(token)) return 4
    if (w.includes(token)) best = Math.max(best, 3)
    // Compare against the word's start, so a typo while still typing ("thinkpda") matches.
    const allowed = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0
    if (allowed && editDistance(token, w.slice(0, token.length)) <= allowed) best = Math.max(best, 2)
  }
  // Loose "letters in order" match only for longer words; short ones match too much.
  if (!best && token.length >= 4 && isSubsequence(token, joined)) best = 1
  return best
}

/** Score of `name` for `query`: 0 means no match, higher is better. Every query word must match. */
export function fuzzyScore(query: string, name: string) {
  const tokens = words(query)
  if (!tokens.length) return 1
  const nameWords = words(name)
  const joined = nameWords.join('')
  let total = 0
  for (const t of tokens) {
    const s = tokenScore(t, nameWords, joined)
    if (!s) return 0
    total += s
  }
  return total
}
