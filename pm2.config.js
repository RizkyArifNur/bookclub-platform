/** @type {import('pm2').ProcessDescription[]} */
module.exports = {
  apps: [
    // ── Tunnel ────────────────────────────────────────────────────────────────
    // Named Cloudflare tunnel — permanent URLs, no rate limits.
    // Patches .env.local once at startup (URLs never change).
    {
      name: 'tunnel',
      script: './scripts/tunnel.sh',
      interpreter: 'bash',
      watch: false,
      autorestart: true,
      restart_delay: 5000,
      kill_timeout: 5000,
      max_restarts: 10,
    },

    // ── Member web ────────────────────────────────────────────────────────────
    {
      name: 'member-web',
      cwd: 'packages/member-web',
      script: 'bun',
      args: 'run dev --port 7000',
      watch: false,
      env: { NODE_ENV: 'development' },
      autorestart: true,
      restart_delay: 3000,
      max_restarts: 10,
    },

    // ── Admin web ─────────────────────────────────────────────────────────────
    {
      name: 'admin-web',
      cwd: 'packages/admin-web',
      script: 'bun',
      args: 'run dev --port 7002',
      watch: false,
      env: { NODE_ENV: 'development' },
      autorestart: true,
      restart_delay: 3000,
      max_restarts: 10,
    },
  ],
}
