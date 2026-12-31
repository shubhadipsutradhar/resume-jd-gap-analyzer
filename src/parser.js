const aliases = {
  JavaScript: ['JS'], TypeScript: ['TS'], 'Node.js': ['NodeJS','Node JS'],
  React: ['React.js','ReactJS'], HTML: ['HTML5'], CSS: ['CSS3'],
  Python: [], Java: [], SQL: [], Git: [], 'C++': [], 'C#': []
}
export const vocabulary = Object.freeze(Object.keys(aliases))
const labels = new Map(Object.entries(aliases).flatMap(([name, variants]) =>
  [name, ...variants].map(term => [term.toLowerCase(), name])))
const terms = [...labels.keys()].sort((a,b) => b.length-a.length)
  .map(term => term.replace(/[.+]/g, '\\$&')).join('|')
const pattern = new RegExp('(?<![a-z0-9_+#])('+terms+')(?![a-z0-9_+#])','g')

export function stripLatex(text) {
  if (!/\\(?:[a-zA-Z]+\*?(?:\[|{|\s|$)|[%&#_{}\\])/.test(text)) return text
  // Consume escaped pairs before interpreting a percent sign as a comment.
  return text.replace(/\\[^\r\n]|%[^\r\n]*/g, part => part.startsWith('%') ? '' : part)
    .replace(/\\(?:begin|end|documentclass|usepackage|url|href|label)\s*(?:\[[^\]]*\])?\{[^{}]*\}/g,' ')
    .replace(/\\([%&#_])/g,'$1')
    .replace(/\\\\|\\[a-zA-Z]+\*?(?:\[[^\]]*\])?|[{}~]/g,' ')
}

export function normalizeText(text) {
  return text.toLowerCase().replace(/\s+/g,' ').trim()
}

const stops = new Set('a an and are as at be by for from have in is it of on or our that the this to we will with you your'.split(' '))
export function tokenize(text) {
  return normalizeText(stripLatex(text)).match(/[\p{L}\d_]+(?:[.-][\p{L}\d_]+)*(?:\+\+|#)?/gu) ?? []
}
export function filterStopWords(tokens) {
  return tokens.filter(word => !stops.has(word.toLowerCase()))
}
export function skillMentions(text) {
  return (normalizeText(stripLatex(text)).match(pattern) ?? []).map(term => labels.get(term))
}
export function extractSkills(text) {
  return [...new Set(skillMentions(text))]
}
