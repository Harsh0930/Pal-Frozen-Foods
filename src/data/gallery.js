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

const palFreshPhotos = [
  ['PAL FRESH RANGE IMAGE -01_.webp', 'Frozen green peas', 'Close-up of frozen green peas'],
  ['PAL FRESH RANGE IMAGE -02_.webp', 'Frozen green beans', 'Close-up of frozen cut green beans'],
  ['PAL FRESH RANGE IMAGE -03.webp', 'Frozen broccoli', 'Close-up of frozen broccoli florets'],
  ['PAL FRESH RANGE IMAGE -04.webp', 'Green peas, ready to enjoy', 'Pal Fresh green peas pack with a bowl of peas'],
  ['PAL FRESH RANGE IMAGE -05_.webp', 'Sweet corn on the table', 'Pal Fresh sweet corn pack beside a plate of corn'],
  ['PAL FRESH RANG IMAGE -06.webp', 'A colourful mix', 'Pal Fresh mixed vegetables pack beside a bowl of vegetables'],
].map(([file, title, alt]) => ({
  category: 'Pal Fresh Range', title, alt, image: `/images/pal-fresh-range-images/${file}`,
}));

const plantPhotos = [
  ['IQF PROCESSING PLANT-01_.webp', 'Packing sweet corn', 'Pal Fresh sweet corn packs on a packaging line'],
  ['IQF PROCESSING PLANT-02.webp', 'Broccoli on the line', 'Broccoli florets moving along a processing conveyor'],
  ['IQF PROCESSING PLANT-03.webp', 'Inside the processing plant', 'Vegetable processing and sorting equipment inside the plant'],
  ['IQF PROCESSING PLANT-04.webp', 'A look inside the plant', 'Visitors and workers beside a vegetable processing line'],
  ['IQF PROCESSING PLANT-05.webp', 'Checking the peas', 'Workers inspecting peas on a processing conveyor'],
].map(([file, title, alt]) => ({
  category: 'IQF Processing Plant', title, alt, image: `/images/IQF-Processing Plant-Images/${file}`,
}));

export const gallery = [
  farmPhotos[0],
  palFreshPhotos[0],
  plantPhotos[0],
  { category: 'Frozzo Culinary', title: 'Golden-hour kind of crunch', image: 'photo-1630384060421-cb20d0e0649d' },
  farmPhotos[1],
  { category: 'Frozzo Culinary', title: 'Made for sharing moments', image: 'photo-1562967914-608f82629710' },
  palFreshPhotos[1],
  plantPhotos[1],
  ...farmPhotos.slice(2),
  ...palFreshPhotos.slice(2),
  ...plantPhotos.slice(2),
];
