import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../public/scroll-story/script.js', import.meta.url), 'utf8');
function story({ reducedMotion = false } = {}) {
  const requests = [];
  const events = {};
  const pending = [];
  const node = () => ({
    classList: { add() {}, toggle() {} }, style: {}, setAttribute() {},
    offsetHeight: 4000, getBoundingClientRect: () => ({ top: 0 }),
    querySelector: () => ({ textContent: 'Chapter' }),
  });
  const context = { setTransform() {}, fillRect() {}, drawImage() {} };
  const nodes = new Map();
  const getNode = (id) => {
    if (!nodes.has(id)) nodes.set(id, node());
    return nodes.get(id);
  };
  const canvas = getNode('storyCanvas');
  canvas.getContext = () => context;
  class Image {
    constructor() { this.events = {}; this.complete = false; this.naturalWidth = 0; }
    addEventListener(type, callback) { this.events[type] = callback; }
    set src(url) { requests.push(url); pending.push(this); }
  }
  const window = {
    location: { origin: 'https://example.com', search: '?embedded=1' },
    parent: {}, innerWidth: 1280, innerHeight: 800,
    matchMedia: () => ({ matches: reducedMotion }), requestAnimationFrame: () => 1,
    addEventListener: (name, handler) => { events[name] = handler; },
  };
  vm.runInNewContext(source, {
    window, Image, URLSearchParams, console,
    document: {
      querySelector: getNode, getElementById: getNode,
      querySelectorAll: () => [node(), node(), node(), node()], documentElement: { dataset: {} },
    },
  });
  return {
    requests, pending,
    progress(value, origin = window.location.origin) {
      events.message({ origin, source: window.parent, data: { type: 'pal-scroll-story-progress', progress: value } });
    },
    async finishLoads(fail = false) {
      let completed = 0;
      while (pending.length) {
        assert.ok(pending.length <= 4, 'At most four concurrent requests');
        const image = pending.shift();
        image.complete = true;
        image.naturalWidth = fail ? 0 : 1920;
        image.naturalHeight = 1080;
        image.events[fail ? 'error' : 'load']();
        await Promise.resolve();
        assert.ok(++completed < 100, 'Loads must terminate without downloading the whole sequence');
      }
    },
  };
}

test('story only loads nearby frames and supports jumping to the last chapter', async () => {
  const instance = story();
  await instance.finishLoads();
  assert.equal(instance.requests.length, 13);
  instance.progress(1);
  await instance.finishLoads();
  assert.ok(instance.requests.includes('./frames/ezgif-frame-275.jpg'));
  assert.equal(instance.requests.length, 26);
  instance.progress(0);
  await instance.finishLoads();
  assert.ok(instance.requests.length < 50);
});

test('story ignores non-finite progress and foreign messages', async () => {
  const instance = story();
  await instance.finishLoads();
  const count = instance.requests.length;
  instance.progress(NaN);
  instance.progress(Infinity);
  instance.progress(1, 'https://foreign.example');
  assert.equal(instance.requests.length, count);
});

test('reduced-motion standalone story loads only the requested frame', async () => {
  const instance = story({ reducedMotion: true });
  await instance.finishLoads();
  assert.equal(instance.requests.length, 1);
  instance.progress(1);
  await instance.finishLoads();
  assert.equal(instance.requests.length, 2);
});
