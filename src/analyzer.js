import { extractSkills, skillMentions, tokenize, filterStopWords } from './parser.js'

export function analyzeSkills(resumeSkills, jdSkills) {
  const known = new Set(resumeSkills)
  const matched = [], missing = []
  const skills = new Set(jdSkills)
  for (const skill of skills) (known.has(skill) ? matched : missing).push(skill)
  return { matched, missing, coveragePercent: skills.size ? Math.round(100 * matched.length / skills.size) : null }
}

export function extractKeywords(text) {
  const counts = new Map()
  for (const word of filterStopWords(tokenize(text))) {
    if (word.length >= 2 && /\p{L}/u.test(word)) counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  return [...counts.keys()].sort((a,b) => counts.get(b)-counts.get(a)).slice(0,8)
}

export function analyze(resume, jd) {
  const weights = new Map()
  for (const skill of skillMentions(jd)) {
    weights.set(skill, Math.min(3, (weights.get(skill) ?? 0) + 1))
  }
  const result = analyzeSkills(extractSkills(resume), [...weights.keys()])
  const sum = skills => skills.reduce((total, skill) => total + weights.get(skill), 0)
  const earned = sum(result.matched)
  const total = earned + sum(result.missing)
  return { ...result, weights: Object.fromEntries(weights), earned, total,
    score: total ? Math.round(100 * earned / total) : null, keywords: extractKeywords(jd) }
}

