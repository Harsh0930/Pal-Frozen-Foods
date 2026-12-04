import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import './JourneyExplorer.css';

export default function JourneyExplorer({ steps }) {
  const [active, setActive] = useState(0);
  const buttons = useRef([]);
  const { label, title, description, frame } = steps[active];
  function onTabKey(event, index) {
    const next = {
      ArrowLeft: (index + steps.length - 1) % steps.length,
      ArrowRight: (index + 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    setActive(next);
    buttons.current[next].focus();
  }
  return <div className="journey-explorer">
    <div className="journey-step-picker" role="tablist" aria-label="Farm-to-freezer stages">
      {steps.map(({ label: tab, Icon }, index) => <button type="button" role="tab" key={tab}
        id={`journey-tab-${tab}`} aria-selected={active === index} aria-controls="journey-detail"
        ref={(node) => { buttons.current[index] = node; }} tabIndex={active === index ? 0 : -1}
        onKeyDown={(event) => onTabKey(event, index)} onClick={() => setActive(index)}>
        <Icon aria-hidden="true" />
        <span>{tab}</span>
      </button>)}
    </div>
    <div className="journey-detail" id="journey-detail" role="tabpanel" aria-labelledby={`journey-tab-${label}`}>
      <div className="journey-art" aria-hidden="true">
        <img key={frame} src={`/scroll-story/frames/ezgif-frame-${frame}.jpg`} alt="" loading="lazy" />
      </div>
      <div className="journey-detail-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        <Link to={active === 0 ? '/pal-farms' : '/products'}>{active === 0 ? 'Discover Pal Farms' : 'Explore the range'} <ArrowOutwardRounded fontSize="inherit" /></Link>
      </div>
    </div>
  </div>;
}
