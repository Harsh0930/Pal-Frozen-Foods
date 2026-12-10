import React, { useRef, useState } from 'react';
import { TextField } from '@mui/material';
import { Link } from 'react-router-dom';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import { hasResumeHeader, RESUME_ACCEPT, resumeFileError } from '../../utils/resumeValidation.js';

export default function CareerApplicationForm({ job, onBusyChange, onSuccess }) {
  const fileInput = useRef(null);
  const chooseButton = useRef(null);
  const inFlight = useRef(false);
  const selectionVersion = useRef(0);
  const [resume, setResume] = useState(null);
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const chooseFile = async (files) => {
    const version = ++selectionVersion.current;
    const file = files?.[0];
    setResume(null);
    setError('');
    let message = files?.length > 1 ? 'Please choose one résumé file.' : resumeFileError(file);
    if (!message) {
      try {
        const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
        if (!hasResumeHeader(file.name, bytes)) message = 'This file does not match its PDF or Word format. Please choose another document.';
      } catch {
        message = 'This file could not be read. Please choose it again.';
      }
    }
    if (version !== selectionVersion.current) return;
    setFileError(message);
    if (!message) setResume(file);
    if (fileInput.current) fileInput.current.value = '';
  };

  const submit = async (event) => {
    event.preventDefault();
    if (inFlight.current) return;
    if (!resume) {
      setFileError('Please choose your résumé file before submitting.');
      chooseButton.current?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    data.set('role', job.title);
    data.set('resume', resume, resume.name);
    inFlight.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    try {
      const response = await fetch('/api/applications', { method: 'POST', body: data });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.applicationId) {
        throw new Error(result?.error || 'Your application could not be submitted. Please try again.');
      }
      setReceipt(result.applicationId);
      onSuccess('Thank you! We received your application and résumé.');
    } catch (failure) {
      setError(failure instanceof TypeError ? 'Unable to connect. Check your connection and try again. Your details and document are still here.' : failure.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  };

  if (receipt) return <div className="application-form application-success" role="status">
    <span className="eyebrow">APPLICATION RECEIVED</span>
    <h2 id="application-title">Thank you for applying.</h2>
    <p>Your application for {job.title} and your résumé have been received.</p>
    <p>Reference: <strong>{receipt}</strong></p>
  </div>;

  return <form className="application-form" onSubmit={submit} aria-busy={busy}>
    <span className="eyebrow">YOUR NEXT CHAPTER</span>
    <h2 id="application-title">Apply for <em>{job.title}</em></h2>
    <p>{job.department} · {job.location}</p>
    <TextField label="Your name" name="name" autoComplete="name" required fullWidth disabled={busy} inputProps={{ maxLength: 120 }} />
    <TextField label="Email address" name="email" type="email" autoComplete="email" required fullWidth disabled={busy} inputProps={{ maxLength: 254 }} />
    <TextField label="Years of experience" name="experience" type="number" inputProps={{ min: 0, max: 80, step: '0.5' }} fullWidth disabled={busy} />
    <div className={`resume-upload${dragging ? ' is-dragging' : ''}${fileError ? ' has-error' : ''}`}
      onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
      onDrop={(event) => { event.preventDefault(); setDragging(false); if (!busy) chooseFile(event.dataTransfer.files); }}>
      <UploadFileOutlined aria-hidden="true" />
      <label htmlFor="application-resume">Upload your résumé <span aria-hidden="true">*</span></label>
      <span id="resume-file-help">Drag and drop your résumé here, or choose a file. PDF, DOC or DOCX · Maximum 5 MB.</span>
      <input ref={fileInput} id="application-resume" type="file" accept={RESUME_ACCEPT} hidden disabled={busy} onChange={(event) => chooseFile(event.target.files)} />
      <button ref={chooseButton} className="resume-choose" type="button" disabled={busy} aria-describedby={`resume-file-help${fileError ? ' resume-file-error' : ''}`} onClick={() => fileInput.current?.click()}>{resume ? 'Replace file' : 'Choose file'}</button>
      {resume && <div className="resume-selection">
        <span role="status"><strong>{resume.name}</strong> · {(resume.size / 1024).toFixed(0)} KB</span>
        <button type="button" disabled={busy} onClick={() => { ++selectionVersion.current; setResume(null); setFileError(''); chooseButton.current?.focus(); }}>Remove</button>
      </div>}
      {fileError && <span id="resume-file-error" className="application-error" role="alert">{fileError}</span>}
    </div>
    {error && <p className="application-error" role="alert">{error}</p>}
    <button className="button-primary form-submit" type="submit" disabled={busy}>{busy ? 'Submitting application…' : 'Submit application'}</button>
    <small className="form-privacy">Read our <Link to="/privacy-policy">privacy policy</Link> for information about your data.</small>
  </form>;
}
