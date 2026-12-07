const farmPhotos = [
  ['one', 'Broccoli harvest', 'Crates of broccoli on a trailer beside rows of crops'],
  ['two', 'Peas on the vine', 'Hands inspecting green pea pods on the vine'],
  ['three', 'Checking the Spinach growth', 'A grower crouching among rows of leafy greens'],
  ['four', 'Fresh ears of corn', 'A farmer holding ears of corn beside a field'],
  ['five', 'Cauliflower in the field', 'A head of cauliflower growing close to the soil'],
  ['six', 'Packing the broccoli harvest', 'Blue and green crates filled with broccoli crowns'],
  ['seven', 'Beside the corn rows', 'A grower holding a product pack in front of tall corn plants'],
  ['eight', 'A closer look at broccoli', 'A freshly cut broccoli crown held up in the field'],
  ['nine', 'Inspecting the corn', 'A man examining an ear of corn beside the crop'],
].map(([file, title, alt]) => ({
  category: 'Farm Sourcing', title, alt, image: `/images/farm-sourcing-images/web/farm-sourcing-${file}.webp`,
}));

export const gallery = [
  farmPhotos[0],
  { category: 'Pal Fresh Range', title: 'A little colour goes a long way', image: 'photo-1540420773420-3366772f4999' },
  { category: 'IQF Processing Plant', title: 'Freshness, frozen in time', image: 'photo-1563636619-e9143da7973b' },
  { category: 'Frozzo Culinary', title: 'Golden-hour kind of crunch', image: 'photo-1630384060421-cb20d0e0649d' },
  farmPhotos[1],
  { category: 'Frozzo Culinary', title: 'Made for sharing moments', image: 'photo-1562967914-608f82629710' },
  { category: 'Pal Fresh Range', title: 'Everyday goodness, made easy', image: 'photo-1459411621453-7b03977f4bfc' },
  { category: 'IQF Processing Plant', title: 'Care at every step', image: 'photo-1581091226825-a6a2a5aee158' },
  ...farmPhotos.slice(2),
];
