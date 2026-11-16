import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'

const config = [
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    ignores: [
      'public/**',
      '**/.venv/**',
      '.next/**',
      '.next-*/**',
      'next-env.d.ts',
    ],
  },
  {
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['components/ui/Media.tsx', 'components/home/FeaturedSheet.tsx'],
    rules: { '@next/next/no-img-element': 'off' },
  },
]

export default config
