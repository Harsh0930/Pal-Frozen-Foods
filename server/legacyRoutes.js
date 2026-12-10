import { products } from '../src/data/products.js';

// Preserve links to the former Wix catalogue when the React site takes over.
const oldProductSlugs = {
  'frozen-green-peas': 'pal-fresh-frozen-green-peas',
  'frozen-baby-corn': 'baby-corn',
  'frozen-cut-green-beans': 'frozen-cut-beans',
  'frozen-okra': 'frozenokra',
  'veggie-patty': 'zingy-veggie-patty',
  'frozen-french-fries': 'french-fries',
  'corn-nuggets': 'cheese-corn-nuggets',
};

export const legacyRoutes = new Map([
  ...products.map((product) => ['/' + (oldProductSlugs[product.id] || product.id), product.path]),
  ['/palfresh', '/products/pal-fresh'], ['/pal-fresh-product', '/products/pal-fresh'],
  ['/frozzo', '/products/frozzo'], ['/frozzo-products', '/products/frozzo'],
  ['/frozzo-frozen-snacks', '/products/frozzo'], ['/frozen-parathas', '/products/frozzo'],
  ['/location', '/contact'], ['/knowmore', '/about'], ['/faq', '/contact/faq'],
  ['/become-a-distributor-of-pal-frozen-foods', '/contact/distributor'], ['/jobs', '/contact/careers'],
  ['/pal-frozen-foods-photo-gallery', '/gallery'], ['/pal-group-haldwani', 'https://smpalgroup.com/'],
]);
