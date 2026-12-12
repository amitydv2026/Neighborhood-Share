const mongoose = require("mongoose");
require("dotenv").config();

const testUri = process.env.MONGO_URI.replace(
  /\/[^/?]+(\?|$)/,
  "/neighborhoodshare_test$1"
);

beforeAll(async () => {
  await mongoose.connect(testUri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});
