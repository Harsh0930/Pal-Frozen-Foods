import React, { useState } from 'react';
import { contactEmail, createEmailDraft } from '../../utils/emailDraft.js';

export default function EmailForm({ children, className, subject, application = false }) {
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);

  const prepareEmail = (event) => {
    event.preventDefault();
    const next = createEmailDraft(new FormData(event.currentTarget).entries(), subject);
    setDraft(next);
    setCopied(false);
    window.location.href = next.url;
  };

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${contactEmail}\nSubject: ${subject}\n\n${draft.body}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return <form className={className} onSubmit={prepareEmail} onChange={() => { setDraft(null); setCopied(false); }}>
    <p className="email-form-help">Prepare an email to our team. Your email app opens with these details; review it and send it there.{application && ' Attach your résumé to the email before sending.'}</p>
    {children}
    {draft && <div className="email-draft-feedback">
      <p role="status">{copied ? 'Email details copied. Paste them into your email and send it to our team.' : 'Your email draft is ready. This website has not sent your message.'}</p>
      <p>If your email app did not open, copy the details below and email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.{application && ' Remember to attach your résumé.'}</p>
      <label>Email details<textarea readOnly value={`Subject: ${subject}\n\n${draft.body}`} rows={6} /></label>
      <button type="button" className="text-link" onClick={copyDraft}>Copy email details</button>
    </div>}
  </form>;
}
