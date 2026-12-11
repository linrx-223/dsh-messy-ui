import { defineConfig } from 'vitest/config'

// CSS-module imports resolve to their real (non-scoped) class names so DOM
// tests can assert computed styles (pointer-events, radii) directly.
export default defineConfig({
  test: {
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
