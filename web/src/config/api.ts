/**
 * Centralized API endpoint configuration for DeepStream / DeepKick Web Dashboard.
 * Reads from NEXT_PUBLIC_* environment variables with localhost development defaults.
 */

export const FLASK_API_URL = (
  process.env.NEXT_PUBLIC_FLASK_API_URL || 'http://localhost:5001'
).replace(/\/+$/, '');

export const GO_API_URL = (
  process.env.NEXT_PUBLIC_GO_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export const NODE_API_URL = (
  process.env.NEXT_PUBLIC_NODE_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

export const DJANGO_API_URL = (
  process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

export const WS_BASE_URL = (
  process.env.NEXT_PUBLIC_WS_URL || GO_API_URL.replace(/^http/, 'ws')
).replace(/\/+$/, '');
