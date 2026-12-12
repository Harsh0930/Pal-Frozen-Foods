import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function surface(city) {
  const lat = THREE.MathUtils.degToRad(city.lat);
  const lng = THREE.MathUtils.degToRad(city.lng);
  return new THREE.Vector3(Math.cos(lat) * Math.cos(lng), Math.sin(lat), -Math.cos(lat) * Math.sin(lng));
}

export default function SupplyGlobe({ cities, city, select, onUnavailable }) {
  const host = useRef(null);
  const pins = useRef([]);
  const focus = useRef(null);
  useEffect(() => {
    const node = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { onUnavailable(); return; }
    node.prepend(renderer.domElement);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, .01, 10);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.rotateSpeed = .45;
    const geometry = new THREE.SphereGeometry(1, 64, 48);
    const material = new THREE.MeshBasicMaterial({ color: 0xeeeeee });
    scene.add(new THREE.Mesh(geometry, material));
    const points = cities.map(surface);
    let alive = true;
    let frame;
    let positioned = false;
    const stopFlight = () => cancelAnimationFrame(frame);
    controls.addEventListener('start', stopFlight);
    function draw() {
      if (!alive) return;
      renderer.render(scene, camera);
      points.forEach((point, i) => {
        const pin = pins.current[i];
        if (!pin) return;
        const screen = point.clone().project(camera);
        pin.hidden = point.dot(camera.position) <= 1 || Math.abs(screen.x) > .97 || Math.abs(screen.y) > .97;
        pin.style.left = `${(screen.x + 1) * 50}%`;
        pin.style.top = `${(1 - screen.y) * 50}%`;
      });
    }
    focus.current = (place) => {
      // Keep nearby Indian depots visible while centering international markets.
      stopFlight();
      const destination = surface(place);
      if (!place.international) destination.lerp(surface({ lat: 22, lng: 78 }), .58);
      destination.normalize().multiplyScalar(3.15);
      if (!positioned || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        positioned = true;
        camera.position.copy(destination);
        controls.update();
        return;
      }
      const start = new THREE.Spherical().setFromVector3(camera.position);
      const end = new THREE.Spherical().setFromVector3(destination);
      const angle = end.theta - start.theta;
      const shortestTurn = Math.atan2(Math.sin(angle), Math.cos(angle));
      const started = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - started) / 600);
        const eased = progress * progress * (3 - 2 * progress);
        camera.position.setFromSphericalCoords(end.radius, THREE.MathUtils.lerp(start.phi, end.phi, eased), start.theta + shortestTurn * eased);
        controls.update();
        if (progress < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    };
    const resize = () => {
      if (!node.clientWidth || !node.clientHeight) return;
      camera.aspect = node.clientWidth / node.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(node.clientWidth, node.clientHeight);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    controls.addEventListener('change', draw);
    resize();
    const texture = new THREE.TextureLoader().load('/images/supply-earth.webp', (image) => {
      if (!alive) return;
      image.colorSpace = THREE.SRGBColorSpace;
      material.map = image;
      material.needsUpdate = true;
      draw();
    }, undefined, () => { if (alive) onUnavailable(); });
    renderer.domElement.addEventListener('webglcontextlost', onUnavailable);
    return () => {
      alive = false;
      stopFlight();
      controls.removeEventListener('start', stopFlight);
      focus.current = null;
      observer.disconnect();
      controls.removeEventListener('change', draw);
      controls.dispose();
      texture.dispose(); geometry.dispose(); material.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onUnavailable);
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [cities, onUnavailable]);
  useEffect(() => { focus.current?.(city); }, [city]);
  return <div className="network-globe" ref={host}>
    {cities.map((place, i) => <button type="button" className="network-pin" data-place={place.name} key={place.name}
      ref={(node) => { pins.current[i] = node; }} aria-label={`Show ${place.name} ${place.role.toLowerCase()}`}
      aria-pressed={place === city} onClick={() => select(place)}><i /><span>{place.name}</span></button>)}
  </div>;
}
