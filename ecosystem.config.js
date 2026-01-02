module.exports = {
  apps: [
    {
      name: 'status-bar',
      script: '.local/opt/status-bar/ts-status-bar/dist/main.js',
      instances: 1,
      exec_mode: 'fork',
    }
  ]
}
