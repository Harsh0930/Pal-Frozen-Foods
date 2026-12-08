const clientId = 'e5d525e4-468f-4843-b4f6-1eb8ae8fafc6';
const api = 'https://www.wixapis.com';

export function enquirySubmission(kind, fields) {
  const values = Object.fromEntries(Array.from(fields, ([key, value]) => [key, value.trim()]));
  if (kind === 'general') {
    const [first, ...rest] = values.name.split(/\s+/);
    return {
      formId: '82d87cf6-dfa7-4b95-a343-fca131112d48',
      submissions: {
        first_name: first, ...(rest.length > 0 && { last_name: rest.join(' ') }),
        email: values.email, ...(values.phone && { phone: values.phone }),
        message: `Subject: ${values.subject}\n\n${values.message}`,
      },
    };
  }
  if (kind !== 'distributor') throw new Error('Unknown enquiry form.');
  const details = [
    ['Applicant / firm', values.firm], ['City and state', values.location], ['Business type', values.business],
    ['Cold storage capacity', values.capacity], ['Distribution fleet', values.fleet], ['Message', values.message],
  ];
  return {
    formId: '4adcc1e6-ba71-4484-a396-403de3c4ada2',
    submissions: {
      email: values.email,
      tell_us_what_you_need_help_with: ['Distributor enquiry', ...details.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`)].join('\n'),
    },
  };
}

export async function wixPost(path, body, token, request = fetch) {
  const response = await request(api + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Wix returned HTTP ${response.status}`);
  return response.json();
}

export async function visitorToken(request = fetch) {
  const result = await wixPost('/oauth2/token', { clientId, grantType: 'anonymous' }, null, request);
  if (!result.access_token) throw new Error('Wix visitor authentication failed.');
  return result.access_token;
}

export async function submitToWix(submission, request = fetch, token) {
  const auth = token || await visitorToken(request);
  const result = await wixPost('/form-submission-service/v4/submissions', { submission }, auth, request);
  const receipt = result.submission;
  if (!receipt?.id || receipt.status !== 'CONFIRMED' || receipt.formId !== submission.formId) {
    throw new Error('Wix did not confirm this submission.');
  }
  return receipt.id;
}
