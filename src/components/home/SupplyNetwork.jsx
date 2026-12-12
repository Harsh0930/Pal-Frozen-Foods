import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicRounded from '@mui/icons-material/PublicRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import './SupplyNetwork.css';

const Globe = lazy(() => import('./SupplyGlobe.jsx').catch(() => ({ default: GlobeUnavailable })));
function GlobeUnavailable({ onUnavailable }) {
  useEffect(onUnavailable, [onUnavailable]);
  return null;
}

// Country markers indicate approximate geographic locations.
const cities = [
  { name: 'Haldwani', region: 'Uttarakhand', role: 'Freezing plant', lat: 29.22, lng: 79.51 },
  { name: 'Lucknow', region: 'Uttar Pradesh', role: 'Depot', lat: 26.85, lng: 80.95 },
  { name: 'Bengaluru', region: 'Karnataka', role: 'Depot', lat: 12.97, lng: 77.59 },
  { name: 'Dehradun', region: 'Uttarakhand', role: 'Depot', lat: 30.32, lng: 78.03 },
  { name: 'Kochi', region: 'Kerala', role: 'Depot', lat: 9.93, lng: 76.27 },
  { name: 'USA', region: 'North America', role: 'International market', lat: 39.8, lng: -98.6, international: true },
  { name: 'Canada', region: 'North America', role: 'International market', lat: 56.1, lng: -106.3, international: true },
  { name: 'Nepal', region: 'South Asia', role: 'International market', lat: 28.4, lng: 84.1, international: true },
  { name: 'Mauritius', region: 'Indian Ocean', role: 'International market', lat: -20.2, lng: 57.5, international: true },
  { name: 'Taiwan', region: 'East Asia', role: 'International market', lat: 23.7, lng: 121, international: true },
];

export default function SupplyNetwork() {
  const [city, select] = useState(cities[0]);
  const [globe, setGlobe] = useState(false);
  const [failed, setFailed] = useState(false);
  const unavailable = useCallback(() => { setFailed(true); setGlobe(false); }, []);
  return <section className="supply-network section-pad" aria-labelledby="network-heading">
    <div className="network-copy">
      <h2 id="network-heading">Our supply <em>network.</em></h2>
      <p>From our freezing plant in Haldwani, our network reaches depots across India and markets around the world.</p>
      <div className="network-cities" role="group" aria-label="Select a supply location">
        {cities.map((place) => <button key={place.name} type="button" aria-pressed={city === place}
          onClick={() => select(place)}><span>{place.name}</span><small>{place.role}</small></button>)}
      </div>
      <Link className="underlined-link" to="/contact/distributor">Ask about supply in your area <ArrowOutwardRounded fontSize="small" /></Link>
    </div>
    <div className="network-atlas">
      <div className="network-map">
        {globe ? <Suspense fallback={<p className="network-status" role="status">Loading globe…</p>}>
          <Globe cities={cities} city={city} select={select} onUnavailable={unavailable} />
        </Suspense> : <>
          <img src={city.international ? "/images/supply-earth.webp" : "/images/supply-india.webp"} width="569" height="398" loading="lazy" alt={city.international ? "Satellite map of the world" : "Satellite map of India"} />
          {cities.filter((place) => Boolean(place.international) === Boolean(city.international)).map((place) => <button type="button" key={place.name} className="network-pin"
            data-place={place.name} aria-pressed={place === city} aria-label={`Show ${place.name} ${place.role.toLowerCase()}`}
            style={place.international ? { left: `${(place.lng + 180) * 100 / 360}%`, top: `${(90 - place.lat) * 100 / 180}%` } : { left: `${(place.lng - 53) * 2}%`, top: `${(39 - place.lat) * 100 / 35}%` }}
            onClick={() => select(place)}><i /><span>{place.name}</span></button>)}
        </>}
      </div>
      <div className="network-caption">
        <div aria-live="polite" aria-atomic="true">
          <div key={city.name}><strong>{city.name}</strong><span>{city.role} · {city.region}</span></div>
        </div>
        <button type="button" aria-pressed={globe} onClick={() => { setFailed(false); setGlobe(!globe); }}>
          <PublicRounded fontSize="small" />{globe ? 'Show map' : 'Explore in 3D'}
        </button>
      </div>
      {failed && <p className="network-notice" role="status">3D is unavailable on this device. You can still explore every location on the map.</p>}
    </div>
  </section>;
}
