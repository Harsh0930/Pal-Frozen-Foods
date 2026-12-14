import React from 'react';
import BrandStoryPage from '../components/common/BrandStoryPage.jsx';

export default function About() {
  return <BrandStoryPage
    heroEyebrow="A LITTLE ABOUT US"
    heroTitle={<>Good food.<br /><em>Good feeling.</em></>}
    heroCopy="We believe the best things in life should be easy to enjoy. That’s why we bring thoughtful sourcing and careful freezing together, for food that fits real life."
    heroAction="Meet the range"
    storyTitle={<>We’re here to make<br />good food <em>feel easy.</em></>}
    storyParagraphs={[
      'At Pal Frozen Foods, we bring together the things that matter: ingredients worth sharing, technology that treats them with care, and a belief that everyday food can still feel special.',
      'Pal Fresh is our love letter to the goodness of the garden. Frozzo is our invitation to make a little more room for fun. Different moods, one promise: thoughtfully made food, ready on your time.',
    ]}
    storyAction="Find your favourites"
    metricsEyebrow="GOOD THINGS, ADDING UP"
    metrics={[
      { value: '13+', label: 'years of food know-how' },
      { value: '45+', label: 'indian cities' },
      { value: '5+', label: 'export countries' },
      { value: '100%', label: 'care in every step' },
      { value: '2', label: 'brands, one promise' },
    ]}
  />;
}
