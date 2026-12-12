import React, { useEffect, useRef } from 'react';
import { initBurgerStory } from './burgerStory.js';
import '../../../public/burger-story/styles.css';

export default function BurgerStory() {
  const root = useRef(null);
  useEffect(() => {
    return initBurgerStory(root.current);
  }, []);
  return <section className="burger-story burger-story-feature" ref={root} aria-labelledby="burger-story-heading">
    <div className="burger-story-pin">
      <canvas aria-hidden="true" />
      <div className="burger-story-shade" aria-hidden="true" />
      <div className="burger-story-copy">
        <span className="burger-story-kicker"><i /> MADE FOR THE MOMENT</span>
        <h2 id="burger-story-heading">Layers of<br /><em>delicious.</em></h2>
        <p>A little anticipation. A lot to savour.</p>
      </div>
    </div>
  </section>;
}
