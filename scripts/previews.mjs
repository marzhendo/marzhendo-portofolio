import { mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

export async function preparePreviews() {
  const root = 'public/screenshots';
  for (const name of await readdir(root, { recursive: true })) {
    if (!name.endsWith('.png')) continue;
    const input = join(root, name);
    for (const [kind, width] of [['card', 840], ['thumb', 220]]) {
      const output = join('public/previews', String(kind), 'screenshots', name + '.webp');
      const prev = await stat(output).catch(() => null);
      if (prev && prev.mtimeMs >= (await stat(input)).mtimeMs) continue;
      await mkdir(dirname(output), { recursive: true });
      await sharp(input).resize({ width: Number(width), withoutEnlargement: true })
        .webp({ quality: 82 }).toFile(output);
    }
  }
}
