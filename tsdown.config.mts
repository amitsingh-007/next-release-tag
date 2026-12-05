import { defineConfig } from 'tsdown';

export default defineConfig({
  target: 'node24',
  minify: true,
  // Inline all dependencies so the published action needs no node_modules.
  deps: {
    alwaysBundle: [/.*/],
  },
});
