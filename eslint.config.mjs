import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

// Existing scene code predates these React 19 rules; keep warnings visible until the scene is refactored.
export default defineConfig([
  ...nextVitals,
  globalIgnores(['.next/**', 'node_modules/**']),
  { rules: {
    'react/display-name': 'warn',
    'react/no-unescaped-entities': 'warn',
    'react-hooks/immutability': 'warn',
    'react-hooks/set-state-in-effect': 'warn',
  } },
]);
