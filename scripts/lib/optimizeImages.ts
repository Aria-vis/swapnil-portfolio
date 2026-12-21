import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';

export interface ProcessedImageResult {
  readonly publicSrc: string;
  readonly width?: number;
  readonly height?: number;
  readonly webpSrcSet?: string;
  readonly avifSrcSet?: string;
}

function resolveSourceFile(
  assetRef: string,
  baseDir: string,
  publicDir: string,
): string | null {
  if (
    assetRef.startsWith('http://') ||
    assetRef.startsWith('https://') ||
    assetRef.startsWith('data:')
  ) {
    return null;
  }
  const abs = assetRef.startsWith('/')
    ? join(publicDir, assetRef.slice(1))
    : resolve(baseDir, assetRef);
  return existsSync(abs) ? abs : null;
}

function extractSvgDimensions(svgPath: string): {
  width?: number;
  height?: number;
} {
  try {
    const raw = readFileSync(svgPath, 'utf8');
    const vbMatch =
      /viewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i.exec(
        raw,
      );
    if (vbMatch && vbMatch[1] && vbMatch[2]) {
      const width = Math.round(Number(vbMatch[1]));
      const height = Math.round(Number(vbMatch[2]));
      if (Number.isFinite(width) && Number.isFinite(height) && width > 0) {
        return { width, height };
      }
    }
  } catch {
    // Ignore malformed SVG dimensions
  }
  return {};
}

/**
 * Optimizes a content raster image with sharp (WebP/AVIF srcset + metadata) or copies SVG cleanly
 * into `public/generated-media/<bucket>/`. Safe no-op for missing or external URIs.
 */
export async function processContentAsset(
  assetRef: string,
  options: {
    readonly baseDir: string;
    readonly publicDir: string;
    readonly bucket: string;
    readonly slug: string;
  },
): Promise<ProcessedImageResult> {
  const absPath = resolveSourceFile(
    assetRef,
    options.baseDir,
    options.publicDir,
  );
  if (!absPath) {
    return { publicSrc: assetRef };
  }

  const ext = extname(absPath).toLowerCase();
  const safeBase = basename(absPath, ext).replace(/[^a-z0-9-_]/gi, '-');
  const outSubDir = join(
    options.publicDir,
    'generated-media',
    options.bucket,
    options.slug,
  );
  mkdirSync(outSubDir, { recursive: true });

  if (ext === '.svg') {
    const dims = extractSvgDimensions(absPath);
    const outName = `${safeBase}.svg`;
    const outFile = join(outSubDir, outName);
    copyFileSync(absPath, outFile);
    return {
      publicSrc: `/generated-media/${options.bucket}/${options.slug}/${outName}`,
      ...dims,
    };
  }

  const isRaster = ['.png', '.jpg', '.jpeg', '.webp', '.avif'].includes(ext);
  if (!isRaster) {
    return { publicSrc: assetRef };
  }

  try {
    const meta = await sharp(absPath).metadata();
    const width = meta.width;
    const height = meta.height;

    const widths = [400, 800, 1200].filter(
      (targetW) => !width || targetW <= width,
    );
    if (widths.length === 0 && width) {
      widths.push(width);
    }

    const webpParts: string[] = [];
    const avifParts: string[] = [];
    const sourceMtime = statSync(absPath).mtimeMs;

    for (const targetW of widths) {
      const webpName = `${safeBase}-${targetW}w.webp`;
      const webpPath = join(outSubDir, webpName);
      const needsWebp =
        !existsSync(webpPath) || statSync(webpPath).mtimeMs < sourceMtime;
      if (needsWebp) {
        await sharp(absPath)
          .resize({ width: targetW, withoutEnlargement: true })
          .webp({ quality: 84 })
          .toFile(webpPath);
      }
      webpParts.push(
        `/generated-media/${options.bucket}/${options.slug}/${webpName} ${targetW}w`,
      );

      const avifName = `${safeBase}-${targetW}w.avif`;
      const avifPath = join(outSubDir, avifName);
      const needsAvif =
        !existsSync(avifPath) || statSync(avifPath).mtimeMs < sourceMtime;
      if (needsAvif) {
        await sharp(absPath)
          .resize({ width: targetW, withoutEnlargement: true })
          .avif({ quality: 72 })
          .toFile(avifPath);
      }
      avifParts.push(
        `/generated-media/${options.bucket}/${options.slug}/${avifName} ${targetW}w`,
      );
    }

    const primaryFallback = webpParts[webpParts.length - 1]?.split(' ')[0];
    return {
      publicSrc: assetRef.startsWith('/')
        ? assetRef
        : (primaryFallback ?? assetRef),
      width,
      height,
      webpSrcSet: webpParts.length > 0 ? webpParts.join(', ') : undefined,
      avifSrcSet: avifParts.length > 0 ? avifParts.join(', ') : undefined,
    };
  } catch {
    return { publicSrc: assetRef };
  }
}
