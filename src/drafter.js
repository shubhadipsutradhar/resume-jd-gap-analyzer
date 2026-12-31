function position(role, company) {
  const title = role.trim() ? 'the ' + role.trim() + ' position' : 'the open position'
  return title + (company.trim() ? ' at ' + company.trim() : '')
}

export function draftOutreach(role, company, matched) {
  const skills = [...new Set(matched)].slice(0,3).join(', ')
  return 'Hello, I’m interested in ' + position(role, company) + '.' +
    (skills ? ' My resume mentions ' + skills + '.' : '') +
    ' Could we discuss what the team is looking for?'
}

export function draftEmail(role, company, matched) {
  const subject = position(role, company).replace(/[\r\n]+/g,' ')
  return 'Subject: Interest in ' + subject + '\n\n' +
    draftOutreach(role, company, matched).replace('Hello, I', 'Hello,\n\nI')
      .replace(' Could we', '\n\nCould we') + '\n\nBest,\n[Your name]'
}

