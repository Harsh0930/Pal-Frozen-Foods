import React, { useRef, useState } from 'react';
import { enquirySubmission, submitToWix } from '../../utils/wixForms.js';
import { contactEmail } from '../../utils/emailDraft.js';

export default function EnquiryForm({ children, kind, submitLabel, onSuccess }) {
  const [state, setState] = useState('idle');
  const sending = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    sending.current = true;
    setState('sending');
    try {
      if (kind === 'general') {
        const response = await fetch('/general-enquiry.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(fields)), signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error('Enquiry could not be saved.');
      } else await submitToWix(enquirySubmission(kind, fields));
      form.reset();
      setState('idle');
      onSuccess(kind === 'distributor' ? 'Thank you! We received your distributor enquiry.' : 'Thank you! We received your enquiry.');
    } catch {
      setState('error');
    } finally {
      sending.current = false;
    }
  }
  return <form method="post" className="form-card" onSubmit={submit} onChange={() => setState('idle')} aria-busy={state === 'sending'}>
    <noscript><p>Please enable JavaScript to submit this form, or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p></noscript>
    <fieldset className="enquiry-fields" disabled={state === 'sending'}>
      {children}
      <button className="button-primary form-submit" type="submit">{state === 'sending' ? 'Sending…' : submitLabel}</button>
    </fieldset>
    {state === 'error' && <p role="alert">We couldn’t confirm your enquiry. Your details are still here. Try again or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>}
  </form>;
}
