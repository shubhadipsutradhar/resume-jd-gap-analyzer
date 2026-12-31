import { vocabulary } from './parser.js'
import { analyze } from './analyzer.js'
import { draftEmail } from './drafter.js'

const $ = id => document.getElementById(id)
const fields = ['resume','jd']
$('list').textContent = 'Supported skills: ' + vocabulary.join(', ')
function refresh() {
  $('results').hidden = true
  $('draft').value = ''
  $('status').textContent = ''
  for (const id of fields) {
    $(id).removeAttribute('aria-invalid')
    $(id[0]+'e').textContent = 'Plain text or LaTeX'
    const n = $(id).value.length
    $(id[0]+'c').textContent = n + (n === 1 ? ' character' : ' characters')
  }
}
$('form').oninput = refresh
$('form').onreset = () => queueMicrotask(refresh)
$('sample').onclick = () => {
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
    $(id[0]+'e').textContent = id === 'jd' ? 'Enter a job description.' : 'Enter a resume.'
  }
  if (empty.length) return $(empty[0]).focus()
  const r = analyze($('resume').value, $('jd').value)
  $('score').textContent = r.total ? r.score + '%' : 'Unavailable'
  $('stats').textContent = r.total
    ? r.earned + ' of ' + r.total + ' points · Coverage ' + r.coveragePercent + '% (' + r.matched.length + ' of ' + (r.matched.length+r.missing.length) + ' skills)'
    : 'No supported skills found in the job description.'
  for (const group of ['matched','missing']) {
    $(group).textContent = r[group].length ? '' : 'None'
    for (const skill of r[group]) {
      const item = document.createElement(group === 'matched' ? 'span' : 'label')
      if (group === 'missing') {
        const box = document.createElement('input')
        box.type = 'checkbox'
        item.append(box)
      }
      item.append(skill + ' ×' + r.weights[skill])
      $(group).append(item)
    }
  }
  $('keywords').textContent = r.keywords.join(' · ') || 'None'
  $('draft').value = draftEmail($('role').value, $('company').value, r.matched)
  $('results').hidden = false
  $('heading').focus()
  $('heading').scrollIntoView()
}
$('draft').oninput = () => { $('status').textContent = '' }
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('draft').value)
    $('status').textContent = 'Email copied.'
  } catch {
    $('draft').select()
    $('status').textContent = 'Copy unavailable. Use your device’s Copy command on the selected text.'
  }
}
refresh()

