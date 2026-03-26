const { execSync } = require('child_process');
const { spawn } = require('child_process');

process.chdir('/Users/abdulrahmant/wajbati');

const child = spawn('/usr/local/bin/npx', ['next', 'dev', '--port', '3000'], {
  cwd: '/Users/abdulrahmant/wajbati',
  stdio: 'inherit',
  env: { ...process.env, PATH: '/usr/local/bin:/usr/bin:/bin:' + (process.env.PATH || '') }
});

child.on('error', (err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
