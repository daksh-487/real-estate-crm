import "dotenv/config";
import app from './app';
import { prisma } from './lib/prisma';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Graceful shutdown on nodemon restart — properly disconnect Prisma
// so the next boot gets a fresh connection without leftover prepared statements
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server.close();
});
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close();
  process.exit(0);
});
