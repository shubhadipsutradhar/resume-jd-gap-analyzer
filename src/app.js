import { vocabulary } from './parser.js'
import { analyze } from './analyzer.js'
import { draftEmail } from './drafter.js'

const $ = id => document.getElementById(id)
const fields = ['resume','jd']
$('list').textContent = 'Supported skills: ' + vocabulary.join(', ')
let revision = 0
function invalidateCopy() {
  revision++
  $('status').textContent = ''
  $('copy').disabled = !$('draft').value.trim()
}

function refresh(event) {
  $('results').hidden = true
  $('draft').value = ''
  invalidateCopy()
  for (const id of fields) {
    if (event && event.target.id !== id) continue
    const field = $(id)
    if (!event || field.value.trim()) {
      field.removeAttribute('aria-invalid')
      $(id + '-hint').textContent = 'Plain text or LaTeX'
    }
    const n = field.value.length
    $(id + '-count').textContent = n + (n === 1 ? ' character' : ' characters')
  }
}
$('form').oninput = refresh
$('form').onreset = () => queueMicrotask(refresh)
$('sample').onclick = () => {
  if ([...fields, 'role', 'company'].some(id => $(id).value.trim()) &&
      !confirm('Replace your current inputs and draft with the sample?')) return
  $('resume').value = 'Frontend Developer | Sample Portfolio\n\nBuilt a responsive dashboard with React, JavaScript and CSS. Used Git to review changes and wrote SQL queries for reporting.'
  $('jd').value = 'Build accessible interfaces in React and TypeScript. Collaborate using Git and maintain CSS components. Experience with React, HTML and Node.js is helpful.'
  $('role').value = 'Frontend Engineer'
  $('company').value = 'Orbit Demo'
  refresh()
}
$('form').onsubmit = event => {
  event.preventDefault()
  refresh()
  const empty = fields.filter(id => !$(id).value.trim())
  for (const id of empty) {
    $(id).setAttribute('aria-invalid','true')
    $(id + '-hint').textContent = id === 'jd' ? 'Enter a job description.' : 'Enter a resume.'
  }
  if (empty.length) return $(empty[0]).focus()
  const result = analyze($('resume').value, $('jd').value)
  $('score').textContent = result.total ? result.score + '%' : 'Unavailable'
  $('stats').textContent = result.total
    ? result.earned + ' of ' + result.total + ' points · Coverage ' + result.coveragePercent + '% (' + result.matched.length + ' of ' + (result.matched.length+result.missing.length) + ' skills)'
    : 'No supported skills found in the job description.'
  for (const group of ['matched','missing']) {
    $(group).textContent = result[group].length ? '' : 'None'
    for (const skill of result[group]) {
      const item = document.createElement(group === 'matched' ? 'span' : 'label')
      if (group === 'missing') {
        const box = document.createElement('input')
        box.type = 'checkbox'
        item.append(box)
      }
      item.append(skill + ' ×' + result.weights[skill])
      $(group).append(item)
    }
  }
  $('keywords').textContent = result.keywords.join(' · ') || 'None'
  $('draft').value = draftEmail($('role').value, $('company').value, result.matched)
  invalidateCopy()
  $('results').hidden = false
  $('heading').focus()
  $('heading').scrollIntoView()
}
$('draft').oninput = invalidateCopy
$('copy').onclick = async () => {
  const request = ++revision
  try {
    await navigator.clipboard.writeText($('draft').value)
    if (request === revision) $('status').textContent = 'Email copied.'
  } catch {
    if (request !== revision) return
    $('draft').focus()
    $('draft').select()
    $('status').textContent = 'Copy unavailable. Use your device’s Copy command on the selected text.'
  }
}
refresh()
