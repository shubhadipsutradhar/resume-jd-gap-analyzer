function position(role, company) {
  const title = role.trim() ? 'the ' + role.trim() + ' position' : 'the open position'
  return (title + (company.trim() ? ' at ' + company.trim() : '')).replace(/\s+/g, ' ')
}

function introduction(target, matched) {
  const skills = [...new Set(matched)].slice(0, 3).join(', ')
  return 'I’m interested in ' + target + '.' +
    (skills ? ' My resume mentions ' + skills + '.' : '')
}

const question = 'Could we discuss what the team is looking for?'

export function draftOutreach(role, company, matched) {
  return ['Hello,', introduction(position(role, company), matched), question].join(' ')
}

export function draftEmail(role, company, matched) {
  const target = position(role, company)
  return [
    'Subject: Interest in ' + target,
    'Hello,',
    introduction(target, matched),
    question,
    'Best,\n[Your name]'
  ].join('\n\n')
}
