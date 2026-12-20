const mongoose = require("mongoose");
const app = require("./app");

const PORT = Number(process.env.PORT) || 5001;
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/docker-test";

async function main() {
  await mongoose.connect(MONGO_URL);
  const server = app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
