const mongoose = require("mongoose");

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be set in the environment");
  }

  const connection = await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB: ${connection.connection.host}`);
}

module.exports = connectDB;