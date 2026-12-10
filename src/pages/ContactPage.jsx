import { contactEmail } from '../utils/emailDraft.js';
import React, { useRef, useState } from 'react';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Accordion, AccordionDetails, AccordionSummary, Dialog, DialogContent, IconButton, TextField } from '@mui/material';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import CallOutlined from '@mui/icons-material/CallOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { faqs } from '../data/faqs.js';
import { positions } from '../data/careers.js';
import EnquiryForm from '../components/common/EnquiryForm.jsx';
import CareerApplicationForm from '../components/common/CareerApplicationForm.jsx';
import { contactTopics as contactTabs } from '../data/contactTopics.js';
import SubmissionToast from '../components/common/SubmissionToast.jsx';

export default function ContactPage() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const path = pathname.replace(/\/+$/, '');
  const activeTab = Math.max(0, contactTabs.findIndex((topic) => topic.path === path));
  const params = new URLSearchParams(search);
  const legacyTab = path === '/contact' && contactTabs.find(({ id }) => id === params.get('tab'));
  const [toast, setToast] = useState(null);
  const showThanks = (message) => setToast((previous) => ({ id: (previous?.id || 0) + 1, message }));
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState('All topics');
  const tabRefs = useRef([]);
  const [job, setJob] = useState(null);
  const [applicationBusy, setApplicationBusy] = useState(false);
  const [department, setDepartment] = useState('All departments');
  const handleTabKey = (event, index) => {
    const last = contactTabs.length - 1;
    const next = { ArrowRight: (index + 1) % contactTabs.length, ArrowLeft: (index + last) % contactTabs.length, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    navigate(contactTabs[next].path);
    tabRefs.current[next]?.focus();
  };
  const filteredFaqs = faqs.filter((faq) => (faqCategory === 'All topics' || faq.category === faqCategory) && `${faq.question} ${faq.answer}`.toLowerCase().includes(faqSearch.toLowerCase()));
  const filteredPositions = positions.filter((position) => department === 'All departments' || department === position.department);
  if (legacyTab) {
    params.delete('tab');
    return <Navigate to={{ pathname: legacyTab.path, search: params.toString(), hash }} replace />;
  }
  return <main className="contact-page">
    <section className="contact-hero"><span className="eyebrow">WE’RE ALL EARS</span><h1>{contactTabs[activeTab].heading || <>Let’s talk about<br /><em>the good stuff.</em></>}</h1><p>A question, an idea, or a new adventure? We’re glad you’re here.</p><a className="contact-hero-action" href="#contact-content">{['Start a conversation', 'Read the answers', 'Enquire about distribution', 'View open positions'][activeTab]} <span aria-hidden="true" className="inline-icon"><ArrowDownwardRounded fontSize="inherit" /></span></a></section>
    <div className="contact-tabs" role="tablist" aria-label="Contact topics">{contactTabs.map(({ id, label, path }, index) => <Link key={id} to={path} id={`contact-tab-${id}`} ref={(node) => { tabRefs.current[index] = node; }} tabIndex={activeTab === index ? 0 : -1} aria-controls="contact-content" onKeyDown={(event) => handleTabKey(event, index)} role="tab" aria-selected={activeTab === index} className={activeTab === index ? 'tab-active' : ''}>{label}<span>0{index + 1}</span></Link>)}</div>
    <div className="contact-content" id="contact-content" role="tabpanel" tabIndex={0} aria-labelledby={`contact-tab-${contactTabs[activeTab].id}`}>
      {activeTab === 0 && <div className="contact-general">
        <div className="contact-intro"><span className="eyebrow">SAY HELLO</span><h2>We’d love to<br /><em>hear from you.</em></h2><p>Send your question to the Pal Frozen Foods team.</p>
          <div className="contact-detail"><span><EmailOutlined aria-hidden="true" /></span><div><small>EMAIL US</small><a href={`mailto:${contactEmail}`}>{contactEmail}</a></div></div>
          <div className="contact-detail"><span><CallOutlined aria-hidden="true" /></span><div><small>CALL US</small><a href="tel:+919520890048">+91 9520890048</a></div></div>
          <div className="contact-detail"><span><LocationOnOutlined aria-hidden="true" /></span><div><small>OUR HOME BASE</small><address>Palam City, Devalchaur, Rampur Road,<br />Haldwani - <a href="https://www.wikidata.org/wiki/Q1499" target="_blank" rel="noreferrer">Uttarakhand</a> 263139</address></div></div>
          <div className="contact-detail"><span><AccessTimeOutlined aria-hidden="true" /></span><div><small>WHEN WE’RE AROUND</small><p>Monday–Saturday, 9:30 am–6:00 pm IST</p></div></div>
        </div>
        <EnquiryForm kind="general" submitLabel="Send enquiry" onSuccess={showThanks}>
          <div className="form-card-head"><span className="eyebrow">GENERAL ENQUIRY</span><span>01 / 04</span></div>
          <div className="form-grid"><TextField label="Your name" name="name" required fullWidth /><TextField label="Email address" name="email" type="email" required fullWidth /><TextField label="Phone number" name="phone" type="tel" fullWidth /><TextField label="Subject" name="subject" required fullWidth /></div>
          <TextField label="Tell us a little more" name="message" required multiline minRows={4} fullWidth />
          <small className="form-privacy">By sending this, you agree to our <Link to="/privacy-policy">privacy policy</Link>.</small>
        </EnquiryForm>
      </div>}
      {activeTab === 1 && <section className="faq-section">
        <div className="tab-intro"><span className="eyebrow">THE LITTLE THINGS, ANSWERED</span><h2>Good questions.<br /><em>Good answers.</em></h2><p>Can’t find what you’re looking for? <a href={`mailto:${contactEmail}`}>Just ask us ↗</a></p></div>
        <div className="faq-controls"><label className="search-field"><SearchRounded aria-hidden="true" /><input aria-label="Search FAQs" placeholder="What are you wondering?" value={faqSearch} onChange={(event) => setFaqSearch(event.target.value)} /></label><div className="faq-categories">{['All topics', ...new Set(faqs.map((faq) => faq.category))].map((item) => <button key={item} aria-pressed={faqCategory === item} className={faqCategory === item ? 'filter-active' : ''} onClick={() => setFaqCategory(item)}>{item}</button>)}</div></div>
        <div className="faq-list">{filteredFaqs.map((faq) => <Accordion key={faq.question} disableGutters elevation={0}><AccordionSummary expandIcon={<span className="accordion-icon"><AddRounded fontSize="inherit" /></span>}><span className="faq-category">{faq.category}</span><strong>{faq.question}</strong></AccordionSummary><AccordionDetails>{faq.answer}</AccordionDetails></Accordion>)}
          {filteredFaqs.length === 0 && <p className="no-faqs">No questions match that search. Try another term.</p>}</div>
      </section>}
      {activeTab === 2 && <section className="distributor-section">
        <div className="tab-intro"><span className="eyebrow">LET’S GROW, TOGETHER</span><h2>Good things<br /><em>travel well.</em></h2><p>Bring Pal Fresh and Frozzo to your customers, with a team that’s right there with you.</p><div className="partner-benefits"><span>Strong dual-brand demand</span><span>Cold-chain marketing support</span><span>A partnership built to grow</span></div></div>
        <EnquiryForm kind="distributor" submitLabel="Send distributor enquiry" onSuccess={showThanks}>
          <div className="form-card-head"><span className="eyebrow">TELL US ABOUT YOUR BUSINESS</span><span>03 / 04</span></div>
          <div className="form-grid"><TextField label="Applicant / firm name" name="firm" required fullWidth /><TextField label="City & state" name="location" required fullWidth />
            <label className="select-field">Business type<select name="business" required defaultValue=""><option value="" disabled>Select one</option><option>Super Stockist</option><option>Distributor</option><option>HoReCa Supplier</option><option>Retailer</option></select></label>
            <TextField label="Cold storage capacity (sq. ft. / tons)" name="capacity" fullWidth /><TextField label="Distribution fleet" name="fleet" fullWidth /><TextField label="Email address" name="email" type="email" required fullWidth /></div>
          <TextField label="Anything else we should know?" name="message" multiline minRows={3} fullWidth />
        </EnquiryForm>
      </section>}
      {activeTab === 3 && <section className="careers-section">
        <div className="careers-intro"><span className="eyebrow">A PLACE TO DO GOOD WORK</span><h2>Bring your whole<br /><em>good self.</em></h2><p>Good food is a team effort. If you like making things better, we might just get along.</p></div>
        <div className="perks-row"><div><b>Food innovation</b><small>Make everyday food more joyful.</small></div><div><b>Cold-chain logistics</b><small>Move good things with care.</small></div><div><b>Sales & marketing</b><small>Help good brands find their people.</small></div></div>
        <div className="jobs-header"><div><span className="eyebrow">OPEN DOORS</span><h3>Find your next thing.</h3></div><select aria-label="Filter by department" value={department} onChange={(event) => setDepartment(event.target.value)}><option>All departments</option>{[...new Set(positions.map((position) => position.department))].map((item) => <option key={item}>{item}</option>)}</select></div>
        <div className="job-list">{filteredPositions.map((position) => <article className="job-row" key={position.title}><div><span>{position.department} · {position.location}</span><h4>{position.title}</h4></div><button onClick={() => setJob(position)}>Apply now <b className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></b></button></article>)}</div>
      </section>}
    </div>
    <Dialog aria-labelledby="application-title" open={Boolean(job)} onClose={() => { if (!applicationBusy) setJob(null); }} maxWidth="sm" fullWidth PaperProps={{ className: 'job-dialog' }}><DialogContent>
      <IconButton className="dialog-close" aria-label="Close application" disabled={applicationBusy} onClick={() => setJob(null)}><CloseRounded fontSize="inherit" /></IconButton>
      {job && <CareerApplicationForm key={job.title} job={job} onBusyChange={setApplicationBusy} onSuccess={showThanks} />}
    </DialogContent></Dialog>
    {toast && <SubmissionToast key={toast.id} message={toast.message} />}
  </main>;
}
