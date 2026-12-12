import React from 'react';
import BrandStoryPage from '../components/common/BrandStoryPage.jsx';

export default function PalFarms() {
  return <BrandStoryPage
    heroImage="/images/pal-fresh-farms-banner.webp"
    heroEyebrow="PAL FARMS"
    heroTitle={<>Where good food<br />starts its journey.</>}
    heroCopy="Our farms are the heart of everything we do. From soil to harvest, we tend every acre with care—so the vegetables that reach your freezer are as fresh as the day they were picked."
    heroAction="Explore our harvest"
    storyTitle={<>We grow what<br />we <em>believe in.</em></>}
    storyParagraphs={[
      'Pal Farms spans over 200 acres of fertile land where we cultivate the vegetables that go into Pal Fresh and Frozzo. We control the entire journey—seed selection, sustainable farming practices, harvest timing, and immediate freezing—so quality is never left to chance.',
      "Every carrot, pea, and bean is picked at its natural peak and frozen within hours. That's the Pal Farms promise: vegetables that taste like they just came from the garden, because they practically did.",
    ]}
    storyAction="Explore our harvest"
    metricsEyebrow="OUR FARM, IN NUMBERS"
    metrics={[
      { value: '13+', label: 'years of farming heritage' },
      { value: '200+', label: 'acres of owned farmland' },
      { value: '100%', label: 'traceable from field to freezer' },
      { value: '2', label: 'flagship brands grown here' },
    ]}
  />;
}
