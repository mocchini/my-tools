'use strict';

const spritePixels = new Map();
const coloredSprites = new Map();
const maxColoredSprites = 128;
let spriteAssetPackLoad;

function spriteCache(cache, key, load) {
  let value = cache.get(key);
  cache.delete(key);
  if (!value) {
    value = load().catch(error => {
      if (cache.get(key) === value) cache.delete(key);
      throw error;
    });
  }
  cache.set(key, value);
  return value;
}

function spriteRGB(hue, saturation, lightness) {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  return [0, 8, 4].map(n => {
    const k = (n + hue / 30) % 12;
    return 255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  });
}

function spriteTone(pixels, i) {
  const r = pixels[i] / 255;
  const g = pixels[i + 1] / 255;
  const b = pixels[i + 2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  if (chroma) {
    if (max === r) hue = (g - b) / chroma;
    else if (max === g) hue = 2 + (b - r) / chroma;
    else hue = 4 + (r - g) / chroma;
  }
  return {hue: (hue * 60 + 360) % 360, chroma, lightness};
}

function recolorSprite(pixels, hue, saturation, lightness) {
  // Find the main hue by weighting visible pixels and spreading votes across nearby hues.
  const hueStep = 15;
  const hueCount = 360 / hueStep;
  const weights = new Float64Array(hueCount);
  const lightnessSums = new Float64Array(hueCount);
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const tone = spriteTone(pixels, i);
    const weight = Math.sqrt(tone.chroma) * pixels[i + 3] / 255;
    const bin = tone.hue / hueStep;
    const lower = Math.floor(bin);
    const upper = (lower + 1) % hueCount;
    const upperWeight = weight * (bin - lower);
    weights[lower] += weight - upperWeight;
    weights[upper] += upperWeight;
    lightnessSums[lower] += (weight - upperWeight) * tone.lightness;
    lightnessSums[upper] += upperWeight * tone.lightness;
  }

  const mainBin = weights.indexOf(Math.max(...weights));
  const mainHue = mainBin * hueStep;
  const mainLightness = weights[mainBin] ? lightnessSums[mainBin] / weights[mainBin] : .5;
  const lightnessShift = Math.max(-.25, Math.min(.25, lightness / 100 - mainLightness));
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const tone = spriteTone(pixels, i);
    const hueOffset = (tone.hue - mainHue + 540) % 360 - 180;
    const hueWeight = Math.max(0, Math.min(1, (75 - Math.abs(hueOffset)) / 45));
    const chromaWeight = Math.min(1, tone.chroma / .12);
    const midtoneWeight = Math.min(1, tone.lightness / .25, (1 - tone.lightness) / .16);
    // Protect near-black lines and near-white highlights while tinting neutral midtones.
    const strength = midtoneWeight * (chromaWeight * hueWeight + (1 - chromaWeight) * .45);
    const tintLightness = Math.max(0, Math.min(1, tone.lightness + lightnessShift * midtoneWeight));
    const rgb = spriteRGB((hue + hueOffset * .22 + 360) % 360, saturation / 100, tintLightness);
    for (let channel = 0; channel < 3; channel++) {
      pixels[i + channel] += (rgb[channel] - pixels[i + channel]) * strength;
    }
  }
}

function invertSpriteHue(pixels) {
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    // Reflect RGB around HSL lightness to rotate hue 180° without changing saturation.
    const sum = Math.max(r, g, b) + Math.min(r, g, b);
    pixels[i] = sum - r;
    pixels[i + 1] = sum - g;
    pixels[i + 2] = sum - b;
  }
}

function monsterSpriteImage(species, palette, lazy = false) {
  const color = palette && !palette.original
    ? ` data-palette="${palette.opposite ? 'opposite' : [palette.hue, palette.saturation, palette.lightness].join(',')}"`
    : '';
  return `<img width="128" height="128" alt="" src="${monsterAssetPath(species)}"${color}${lazy ? ' loading="lazy"' : ''}>`;
}

function monsterSprite(monster) {
  const stars = { normal: '', rare: '✦', super: '✦✦', ultra: '✦✦✦', legend: '♛' };
  const badge = stars[monster.rarity];
  return `<span class="monster-art" aria-hidden="true">${monsterSpriteImage(speciesFor(monster), paletteFor(monster))}${badge ? `<span class="sprite-rank">${badge}</span>` : ''}</span>`;
}

async function loadPackedSprite(path) {
  if (!spriteAssetPackLoad) {
    // Local file URLs can display PNGs but cannot read their pixels through canvas.
    spriteAssetPackLoad = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './sprite-assets.js';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        spriteAssetPackLoad = undefined;
        reject(new Error('Sprite asset pack unavailable'));
      };
      document.head.append(script);
    });
  }
  await spriteAssetPackLoad;
  const bytes = Uint8Array.from(atob(spriteAssetPack[path]), char => char.charCodeAt(0));
  return createImageBitmap(new Blob([bytes], {type: 'image/png'}));
}

function readSpritePixels(source, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(source, 0, 0);
  return context.getImageData(0, 0, width, height);
}

function loadSpritePixels(path) {
  return spriteCache(spritePixels, path, async () => {
    let bitmap;
    if (location.protocol !== 'file:') {
      try {
        const response = await fetch(path, {cache: 'no-cache'});
        if (response.ok) bitmap = await createImageBitmap(await response.blob());
      } catch {
        // Use the packaged bytes if the current PNG cannot be fetched or decoded.
      }
    }
    bitmap ??= await loadPackedSprite(path);
    try {
      return readSpritePixels(bitmap, bitmap.width, bitmap.height);
    } finally {
      bitmap.close();
    }
  });
}

function loadMonsterSprite(img) {
  const path = img.getAttribute('src');
  const {palette} = img.dataset;
  const key = `${path}:${palette}`;
  const colored = spriteCache(coloredSprites, key, async () => {
    const source = await loadSpritePixels(path);
    const pixels = source.data.slice();
    if (palette === 'opposite') invertSpriteHue(pixels);
    else recolorSprite(pixels, ...palette.split(',').map(Number));
    return new ImageData(pixels, source.width, source.height);
  });
  if (coloredSprites.size > maxColoredSprites) {
    coloredSprites.delete(coloredSprites.keys().next().value);
  }
  colored.then(pixels => {
    if (!img.isConnected) return;
    const canvas = document.createElement('canvas');
    canvas.width = pixels.width;
    canvas.height = pixels.height;
    canvas.getContext('2d').putImageData(pixels, 0, 0);
    img.replaceWith(canvas);
  }).catch(error => console.warn('Could not recolor monster sprite', path, error));
}

function observeMonsterSprites(screen) {
  const selector = 'img[data-palette]';
  new MutationObserver(records => {
    for (const {addedNodes} of records) {
      for (const node of addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(selector)) loadMonsterSprite(node);
        node.querySelectorAll(selector).forEach(loadMonsterSprite);
      }
    }
  }).observe(screen, {childList: true, subtree: true});
}
