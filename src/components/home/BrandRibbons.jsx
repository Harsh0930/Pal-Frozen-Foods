import React from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import { Link } from 'react-router-dom';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import AcUnitRounded from '@mui/icons-material/AcUnitRounded';
import { useBrand } from '../../context/BrandThemeContext.jsx';
import './BrandRibbons.css';

const ranges = [
  { id: 'pal-fresh', name: 'PAL FRESH', phrase: 'FROM OUR FARMS TO YOUR FREEZER', action: 'Explore vegetables', Icon: SpaOutlined },
  { id: 'frozzo', name: 'FROZZO', phrase: 'GOOD TIMES, MADE EASY', action: 'Explore snacks', Icon: AcUnitRounded },
];

export default function BrandRibbons() {
  const { setBrand } = useBrand();

  return <section className="brand-ribbons" aria-label="Explore Pal Fresh and Frozzo">
    <div className="brand-ribbons-stage">
      {ranges.map(({ id, name, phrase, action, Icon }) => <Link
        key={id}
        className={`brand-ribbon brand-ribbon-${id}`}
        to={`/products/${id}`}
        onClick={() => setBrand(id)}
        aria-label={`${action} from ${name}`}
      >
        <div className="brand-ribbon-track" aria-hidden="true">
          {[0, 1].map((copy) => <div className="brand-ribbon-copy" key={copy}>
            {[0, 1].map((repeat) => <React.Fragment key={repeat}>
              <span className="brand-ribbon-symbol"><Icon /></span>
              <strong className="brand-ribbon-name">{name}</strong>
              <span className="brand-ribbon-phrase">{phrase}</span>
              <span className="brand-ribbon-action">{action}<span className="inline-icon brand-ribbon-plus"><AddRounded fontSize="inherit" /></span></span>
            </React.Fragment>)}
          </div>)}
        </div>
      </Link>)}
    </div>
  </section>;
}
