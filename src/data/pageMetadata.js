export const defaultSiteUrl = 'https://palfrozenfoods.in';

export const pageMetadata = {
  '/': ['Pal Frozen Foods | Farm-Fresh Frozen Veggies & Snacks', 'Explore Pal Fresh frozen vegetables and Frozzo ready-to-cook snacks from Pal Frozen Foods in Haldwani, Uttarakhand.'],
  '/about': ['About Us | Pal Frozen Foods', 'Meet Pal Frozen Foods and discover the sourcing, freezing and quality care behind Pal Fresh and Frozzo.'],
  '/pal-farms': ['Pal Farms | Pal Frozen Foods', 'Explore the farming story behind Pal Fresh and Frozzo, from growing vegetables to careful harvesting and freezing.'],
  '/products': ['Our Products | Pal Fresh & Frozzo', 'Browse Pal Fresh frozen vegetables and Frozzo snacks. Search the range and contact our team for packaging and bulk supply details.'],
  '/products/pal-fresh': ['Pal Fresh Frozen Vegetables | Pal Frozen Foods', 'Explore Pal Fresh frozen green peas, sweet corn, broccoli and mixed vegetables for retail, food service and bulk supply.'],
  '/products/frozzo': ['Frozzo Frozen Snacks | Pal Frozen Foods', 'Explore Frozzo ready-to-cook snacks, including veg momos, aloo tikki, French fries and parathas. Contact Pal Frozen Foods for supply enquiries.'],
  '/contact': ['Contact Us | Pal Frozen Foods', 'Contact Pal Frozen Foods for general enquiries, distributor partnerships and careers, or browse frequently asked questions.'],
  '/gallery': ['Gallery | Pal Frozen Foods', 'Explore the Pal Frozen Foods gallery, featuring food, farming and the inspiration behind Pal Fresh and Frozzo.'],
  '/privacy-policy': ['Privacy Policy | Pal Frozen Foods', 'Read the Pal Frozen Foods privacy policy and find contact details for questions about your information.'],
};

export function getPageMetadata(pathname, siteUrl = defaultSiteUrl) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const entry = Object.hasOwn(pageMetadata, path) ? pageMetadata[path] : null;
  return {
    title: entry?.[0] || 'Page Not Found | Pal Frozen Foods',
    description: entry?.[1] || 'This page could not be found. Visit Pal Frozen Foods to explore our products or contact our team.',
    canonical: entry ? new URL(path, siteUrl).href : null,
    robots: entry ? 'index, follow' : 'noindex, follow',
    image: new URL('/images/pal-fresh-home-hero.webp', siteUrl).href,
  };
}
