export const brandIds = ['pal-fresh', 'frozzo'];

export const brandNames = {
  'pal-fresh': 'Pal Fresh',
  frozzo: 'Frozzo',
};

export const isBrand = (value) => Object.prototype.hasOwnProperty.call(brandNames, value);
