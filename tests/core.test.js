import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeText, extractSkills, stripLatex, tokenize, filterStopWords } from '../src/parser.js'
import { analyzeSkills, analyze, extractKeywords } from '../src/analyzer.js'
import { draftOutreach, draftEmail } from '../src/drafter.js'

test('normalize', () => assert.equal(normalizeText('  Node.JS\n SQL  '),'node.js sql'))
for (const [text, skills] of [
  ['  ',[]], ['JS, JavaScript, js',['JavaScript']], ['JavaScript NoSQL GitHub',['JavaScript']],
  ['C++/C#, SQL.', ['C++','C#','SQL']], ['Node JS, NodeJS',['Node.js']],
  ['Python React.js HTML5 CSS3',['Python','React','HTML','CSS']], ['Clear communication',[]],
  ['\\begin{itemize}\\item \\textbf{C\\#} \\href{https://git.test}{Python}\\end{itemize}', ['C#','Python']],
  ['\\section{Skills} % Java\nSQL',['SQL']], ['C++17 foo_git C##',[]]
]) test('extract '+text, () => assert.deepEqual(extractSkills(text),skills))

test('plain text', () => assert.equal(stripLatex('50% growth {SQL}'),'50% growth {SQL}'))
test('tokens', () => assert.deepEqual(tokenize('C++, C# & Node.js.'),['c++','c#','node.js']))
test('stop words', () => assert.deepEqual(filterStopWords(Object.freeze(['the','job'])),['job']))
test('keyword ranking', () => assert.deepEqual(extractKeywords('The cloud and SQL cloud'),['cloud','sql']))
for (const [resume,jd,matched,missing,coveragePercent] of [
  [['Git','SQL','Java'],['Java','Python','SQL'],['Java','SQL'],['Python'],67],
  [['SQL','SQL'],['SQL','SQL','Git'],['SQL'],['Git'],50],
  [['Git'],[],[],[],null], [[],['Git','SQL'],[],['Git','SQL'],0],
  [['Git'],['Git'],['Git'],[],100], [['Git','SQL'],['SQL','Git'],['SQL','Git'],[],100]
]) test('coverage '+jd, () => assert.deepEqual(analyzeSkills(Object.freeze(resume),Object.freeze(jd)),{matched,missing,coveragePercent}))
test('weight cap and aliases', () => {
  const r = analyze('JS','JS JavaScript JS JS Git')
  assert.equal(r.score,75)
  assert.equal(r.coveragePercent,50)
  assert.deepEqual(r.weights,{JavaScript:3,Git:1})
})
test('no vocabulary', () => assert.equal(analyze('JS','Communication').score,null))
test('trim', () => assert.match(draftOutreach(' Intern ',' Orbit Demo ',[]),/the Intern position at Orbit Demo/))
test('generic', () => assert.equal(draftOutreach('','',[]),'Hello, I’m interested in the open position. Could we discuss what the team is looking for?'))
test('three skills', () => assert.match(draftOutreach('','',Object.freeze(['SQL','SQL','Git','Python','Java'])),/mentions SQL, Git, Python\./))
test('company only', () => assert.match(draftOutreach('','Orbit Demo',[]),/open position at Orbit Demo/))
test('title only', () => assert.match(draftOutreach('Intern','',[]),/Intern position\./))
test('email uses only shared skills', () => {
  const email = draftEmail('Intern','Orbit Demo',analyze('SQL','Git SQL').matched)
  assert.match(email,/^Subject: Interest in the Intern position at Orbit Demo/)
  assert.match(email,/SQL/)
  assert.doesNotMatch(email,/Git/)
})

test('ignore inline comments on LaTeX content lines', () => {
  const jd = '\\section{Skills}\nSQL % Java\nPython'
  assert.deepEqual(extractSkills(jd), ['SQL', 'Python'])
  assert.equal(analyze('SQL Python', jd).score, 100)
})
test('escaped percentage keeps visible text until the next comment', () => {
  assert.deepEqual(extractSkills('\\item 30\\% improvement in SQL % Git'), ['SQL'])
})
test('plain text percentages preserve the rest of a line', () => {
  assert.deepEqual(extractSkills('50% SQL, 50% Python'), ['SQL','Python'])
})
test('email formatting preserves company text and normalizes newlines', () => {
  const email = draftEmail('Cloud\nEngineer','How Could we Labs',[])
  assert.equal(email.split('How Could we Labs').length, 3)
  assert.ok(email.includes('the Cloud Engineer position at How Could we Labs.\n\nCould we'))
})
