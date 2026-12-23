import { spawn } from 'node:child_process';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ensureDerivedDir, derivedDirFor } from '@/lib/media/storage';
import { watermarkSvg } from '@/lib/media/watermark';

export type Derivatives = {
  width: number;
  height: number;
  /** Relative file names under the artwork's derived folder. */
  files: string[];
};

/** Renders one watermarked raster derivative. EXIF (including GPS) is dropped. */
async function renderRaster(
  source: string,
  maxWidth: number,
  format: 'webp' | 'jpg',
  quality: number
) {
  const base = sharp(source, { failOn: 'none', limitInputPixels: 268_402_689 }).rotate();
  const resized = await base
    .clone()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });

  const { width = 0, height = 0 } = resized.info;
  const overlay = Buffer.from(watermarkSvg(width, height));
  const pipeline = sharp(resized.data).composite([{ input: overlay, top: 0, left: 0 }]);
  const encoded =
    format === 'webp'
      ? await pipeline.webp({ quality }).toBuffer()
      : await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();

  return { data: encoded, width, height };
}

/**
 * Builds the public (watermarked) derivatives for an image artwork:
 *   thumb.webp  - grid cards          (700px)
 *   card.webp   - detail page         (1400px)
 *   large.jpg   - larger view and the file served on download (2200px)
 */
export async function processImage(originalAbs: string, artworkId: number): Promise<Derivatives> {
  const dir = await ensureDerivedDir(artworkId);
  const thumb = await renderRaster(originalAbs, 700, 'webp', 80);
  const card = await renderRaster(originalAbs, 1400, 'webp', 82);
  const large = await renderRaster(originalAbs, 2200, 'jpg', 86);

  await writeFile(path.join(dir, 'thumb.webp'), thumb.data);
  await writeFile(path.join(dir, 'card.webp'), card.data);
  await writeFile(path.join(dir, 'large.jpg'), large.data);

  return {
    width: large.width,
    height: large.height,
    files: ['thumb.webp', 'card.webp', 'large.jpg'],
  };
}

function run(bin: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`${bin} exited with ${code}: ${stderr.slice(-800)}`));
    });
  });
}

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';

async function probeVideo(input: string): Promise<{ width: number; height: number }> {
  const out = await run(FFPROBE, [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height',
    '-of', 'csv=p=0:s=x',
    input,
  ]);
  const [width, height] = out.trim().split('x').map(Number);
  if (!width || !height) throw new Error('Could not read video dimensions');
  return { width, height };
}

/**
 * Builds the public video derivatives:
 *   web.mp4    - 720p-class H.264 with the watermark burned in
 *   poster.jpg - watermarked still used as the player poster
 */
export async function processVideo(originalAbs: string, artworkId: number): Promise<Derivatives> {
  const dir = await ensureDerivedDir(artworkId);
  const { width, height } = await probeVideo(originalAbs);

  const targetWidth = Math.min(1280, width - (width % 2));
  const targetHeight = Math.round((height * targetWidth) / width / 2) * 2;

  // Watermark overlay sized to the output frame.
  const overlayPath = path.join(dir, '_watermark.png');
  const overlay = await sharp(Buffer.from(watermarkSvg(targetWidth, targetHeight)))
    .png()
    .toBuffer();
  await writeFile(overlayPath, overlay);

  const webPath = path.join(dir, 'web.mp4');
  try {
    await run(FFMPEG, [
      '-y',
      '-i', originalAbs,
      '-i', overlayPath,
      '-filter_complex',
      `[0:v]scale=${targetWidth}:${targetHeight},setsar=1[base];[base][1:v]overlay=0:0,format=yuv420p[out]`,
      '-map', '[out]',
      '-map', '0:a?',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '26',
      '-c:a', 'aac',
      '-b:a', '96k',
      '-movflags', '+faststart',
      webPath,
    ]);

    const posterPath = path.join(dir, 'poster.jpg');
    await run(FFMPEG, ['-y', '-ss', '0.5', '-i', webPath, '-frames:v', '1', '-q:v', '3', posterPath]);
  } finally {
    await rm(overlayPath, { force: true });
  }

  return { width, height, files: ['web.mp4', 'poster.jpg'] };
}

/** Removes every derivative for an artwork. */
export async function removeDerivatives(artworkId: number): Promise<void> {
  await rm(derivedDirFor(artworkId), { recursive: true, force: true });
}
