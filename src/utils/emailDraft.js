export const contactEmail = 'marketing@smpalgroup.com';

const labels = {
  name: 'Name', email: 'Email', phone: 'Phone', subject: 'Subject', message: 'Message',
  firm: 'Applicant / firm', location: 'City & state', business: 'Business type',
  capacity: 'Cold storage capacity', fleet: 'Distribution fleet', experience: 'Years of experience',
};

export function createEmailDraft(entries, subject) {
  const body = Array.from(entries)
    .filter(([, value]) => typeof value === 'string' && value.trim())
    .map(([name, value]) => `${labels[name] || name}: ${value.trim()}`)
    .join('\r\n\r\n');
  return {
    body,
    url: `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  };
}
