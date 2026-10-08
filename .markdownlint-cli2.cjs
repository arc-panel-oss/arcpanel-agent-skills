// Same rules as the arcpanel repository (workspace AGENTS.md §3).
module.exports = {
  config: {
    MD010: false,
    MD013: false,
    MD024: false,
    MD033: false,
    // Prompts, graders and the shared safety block are fragments, not documents
    MD041: false,
  },
  globs: ['**/*.md'],
  ignores: ['node_modules/**', 'evals/results/**', 'temp/**'],
};
