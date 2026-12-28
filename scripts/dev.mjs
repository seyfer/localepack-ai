import { createServer } from 'net';
import { spawn } from 'child_process';

function findAvailablePort(port) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', () => resolve(findAvailablePort(port + 1)));
    server.once('listening', () => server.close(() => resolve(port)));
    server.listen(port);
  });
}

const port = await findAvailablePort(3001);
if (port !== 3001) {
  console.log(`Port 3001 in use, starting on port ${port}`);
}

spawn('next', ['dev', '-p', port], { stdio: 'inherit', shell: true });
