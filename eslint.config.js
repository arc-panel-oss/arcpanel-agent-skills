import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['node_modules/**', 'vendor/**', 'temp/**'] },
  ...tseslint.configs.recommended,
  // Same as arcpanel-cli: the scripts handle JSON of other tools
  { rules: { '@typescript-eslint/no-explicit-any': 'off' } },
  {
    files: ['**/*.cjs'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
);
