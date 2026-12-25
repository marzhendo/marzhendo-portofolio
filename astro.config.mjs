// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

import { preparePreviews } from './scripts/previews.mjs';

await preparePreviews();
export default defineConfig({
  site: 'https://marzhendo.my.id',
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'three-core', test: /three\.core\.js$/ }] },
        },
      },
    },
  },
  output: 'server',
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
});
