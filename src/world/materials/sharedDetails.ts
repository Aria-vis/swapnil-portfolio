import * as THREE from 'three';

/**
 * Generates one shared tileable greyscale grain texture used as bump & subtle detail map
 * across terrain, masonry walls, and roads (Section 8.8 & 22.4).
 */
export function createSharedDetailTexture(
  size = 256,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = hash - Math.floor(hash);
      const wave = Math.sin(x * 0.098 + Math.cos(y * 0.098)) * 0.5 + 0.5;
      const v = Math.round((wave * 0.45 + grain * 0.55) * 255);
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(28, 28);
  texture.anisotropy = 4;
  return texture;
}
