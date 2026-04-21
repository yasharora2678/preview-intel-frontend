// Centralised colour/label maps so badge components stay thin

export const STATUS_MAP = {
  completed:  { label: 'Completed',  color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  processing: { label: 'Processing', color: 'var(--color-info)',    bg: 'var(--color-info-bg)' },
  pending:    { label: 'Pending',    color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
  failed:     { label: 'Failed',     color: 'var(--color-danger)',  bg: 'var(--color-danger-bg)' },
  no_content: { label: 'No Content', color: 'var(--color-neutral)', bg: 'rgba(107,114,128,0.1)' },
}

export const SEVERITY_MAP = {
  critical:   { label: 'Critical',   color: 'var(--severity-critical)',   bg: 'var(--severity-critical-bg)' },
  warning:    { label: 'Warning',    color: 'var(--severity-warning)',    bg: 'var(--severity-warning-bg)' },
  suggestion: { label: 'Suggestion', color: 'var(--severity-suggestion)', bg: 'var(--severity-suggestion-bg)' },
}

export const ISSUE_TYPE_MAP = {
  bug:         { label: 'Bug',         color: 'var(--type-bug)' },
  security:    { label: 'Security',    color: 'var(--type-security)' },
  performance: { label: 'Performance', color: 'var(--type-performance)' },
  style:       { label: 'Style',       color: 'var(--type-style)' },
  test:        { label: 'Test',        color: 'var(--type-test)' },
}

export const PR_STATE_MAP = {
  open:   { label: 'Open',   color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  closed: { label: 'Closed', color: 'var(--color-danger)',  bg: 'var(--color-danger-bg)' },
  merged: { label: 'Merged', color: '#a855f7',              bg: 'rgba(168,85,247,0.1)' },
}

export const ISSUE_SEVERITY_COLORS = {
  critical:   '#ef4444',
  warning:    '#f59e0b',
  suggestion: '#3b82f6',
}

export const ISSUE_TYPE_COLORS = {
  bug:         '#ef4444',
  security:    '#f97316',
  performance: '#a855f7',
  style:       '#3b82f6',
  test:        '#06b6d4',
}

export const LLM_PROVIDERS = [
  { value: 'openai',       label: 'OpenAI (GPT-4o)' },
  { value: 'anthropic',    label: 'Anthropic Claude' },
  { value: 'groq',         label: 'Groq' },
  { value: 'openrouter',   label: 'OpenRouter' },
  { value: 'huggingface',  label: 'HuggingFace' },
]

export const ANALYTICS_PERIODS = [
  { value: '7d',  label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: 'all', label: 'All time' },
]

export const REPO_TABS = ['overview', 'pull-requests', 'reviews', 'analytics', 'settings']
