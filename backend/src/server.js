const http = require("http");
const app = require("./app");
const { PORT } = require("./config/env");
const prisma = require("./config/prisma");
const { initSocket } = require("./utils/socket");

const server = http.createServer(app);
initSocket(server);

const start = async () => {
  try {
    await prisma.$connect();
    server.listen(PORT, () =>
      console.log(`FairShare API running on http://localhost:${PORT}`),
    );
  } catch (error) {
    console.error("Could not connect to the database:", error.message);
    process.exit(1);
  }
};

start();
