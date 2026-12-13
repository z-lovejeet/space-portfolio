import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // React Three Fiber is imperative by design: scenes mutate three.js objects
    // (uniforms, positions, cameras) inside useFrame, and build procedural geometry
    // with Math.random() inside useMemo. The React Compiler purity/immutability rules
    // flag exactly those idioms, so they are scoped off for the 3D layer only.
    files: ['src/components/three/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'source-assets/**', 'public/draco/**']),
]);
