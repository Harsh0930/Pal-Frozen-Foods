import { contactEmail } from '../../utils/emailDraft.js';
import React, { useEffect, useRef, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import { Link, useLocation } from 'react-router-dom';
import CloseRounded from '@mui/icons-material/CloseRounded';
import ForumRounded from '@mui/icons-material/ForumRounded';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import MailOutlineRounded from '@mui/icons-material/MailOutlineRounded';

const topics = [
  { id: 'availability', label: 'Find our products', Icon: StorefrontOutlined },
  { id: 'bulk', label: 'Discuss a bulk order', Icon: Inventory2Outlined },
  { id: 'team', label: 'Contact the team', Icon: MailOutlineRounded },
];

function Reply({ topic }) {
  if (topic === 'availability') {
    return <>Our products are available through stores supplied by our depots. <Link to="/contact/faq">Ask us about availability</Link> near you.</>;
  }
  if (topic === 'bulk') {
    return <>We’d be happy to discuss your requirements. <Link to="/contact/distributor">Tell us about your business</Link> and our team can help.</>;
  }
  return <>You can email us at <a href={`mailto:${contactEmail}`}>{contactEmail}</a> or call <a href="tel:+919520890048">+91 9520890048</a>.</>;
}

export default function ContactBot() {
  const [open, setOpen] = useState(false);
  const [visibleOn, setVisibleOn] = useState(null);
  const [messages, setMessages] = useState([]);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const conversationRef = useRef(null);
  const location = useLocation();
  useEffect(() => {
    let hero;
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.target !== hero) return;
      const pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      setVisibleOn(pastHero ? location.pathname : null);
      if (!pastHero) setOpen(false);
    });
    function observePage() {
      const main = document.querySelector('main');
      const nextHero = main?.querySelector(':scope > section:first-child');
      if (hero && hero === nextHero) return;
      visibility.disconnect();
      hero = nextHero;
      if (hero) {
        setVisibleOn(null);
        visibility.observe(hero);
      } else {
        setVisibleOn(main && main.getAttribute('role') !== 'status' ? location.pathname : null);
      }
    }
    // Lazy routes replace the loading placeholder with the page's main element.
    const pages = new MutationObserver(observePage);
    pages.observe(document.getElementById('root'), { childList: true });
    observePage();
    return () => { pages.disconnect(); visibility.disconnect(); };
  }, [location.pathname]);
  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open]);
  useEffect(() => {
    const conversation = conversationRef.current;
    if (open && conversation) conversation.scrollTop = conversation.scrollHeight;
  }, [messages, open]);
  const close = () => { setOpen(false); toggleRef.current?.focus(); };

  const chooseTopic = (topic) => {
    setMessages((current) => current.at(-1)?.topic === topic.id ? current : [...current.slice(-5), { label: topic.label, topic: topic.id }]);
  };

  return <div className="contact-bot" hidden={visibleOn !== location.pathname}>
    <section
      id="contact-bot-panel"
      className="contact-bot-panel"
      aria-label="Pal Frozen Foods contact assistant"
      hidden={!open}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }}
    >
      <header className="contact-bot-header">
        <span className="contact-bot-avatar" aria-hidden="true"><ForumRounded /></span>
        <div><strong>A little help?</strong><small>Quick answers from Pal Assist</small></div>
        <button ref={closeRef} className="contact-bot-close" type="button" aria-label="Close chat" onClick={close}>
          <CloseRounded aria-hidden="true" />
        </button>
      </header>
      <div ref={conversationRef} className="contact-bot-conversation" role="log" aria-label="Your questions and answers" aria-live="polite" aria-relevant="additions text">
        <p className="contact-bot-message">Good food starts with a conversation. What would you like to know?</p>
        {messages.map((message, index) => <React.Fragment key={`${index}-${message.topic}`}>
          <p className="contact-bot-message contact-bot-user-message">{message.label}</p>
          <p className="contact-bot-message"><Reply topic={message.topic} /></p>
        </React.Fragment>)}
      </div>
      <div className="contact-bot-topics" aria-label="Choose a topic">
        {topics.map((topic) => <button key={topic.id} type="button" onClick={() => chooseTopic(topic)}><topic.Icon aria-hidden="true" />{topic.label}<span aria-hidden="true" className="inline-icon"><AddRounded fontSize="inherit" /></span></button>)}
      </div>
      {messages.length > 0 && <button className="contact-bot-reset" type="button" onClick={() => setMessages([])}>Start a new conversation</button>}
    </section>
    <button
      className="contact-bot-toggle"
      ref={toggleRef}
      type="button"
      aria-label={open ? 'Close contact assistant' : 'Let’s talk, open contact assistant'}
      aria-expanded={open}
      aria-controls="contact-bot-panel"
      onClick={() => setOpen((isOpen) => !isOpen)}
    >
      <span className="contact-toggle-mark" aria-hidden="true">
        <ForumRounded className="contact-toggle-chat" />
        <CloseRounded className="contact-toggle-close" />
      </span>
    </button>
  </div>;
}
