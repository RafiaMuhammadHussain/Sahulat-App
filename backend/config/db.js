// const mongoose = require("mongoose");

// function connectDB() {
//   mongoose
//     .connect(process.env.MONGO_URI)
//     .then(function () {
//       console.log("MongoDB connected");
//     })
//     .catch(function (error) {
//       console.log("MongoDB connection failed:", error.message);
//       process.exit(1);
//     });
// }

// module.exports = connectDB;


const dns = require("dns");

// Use Google and Cloudflare DNS
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
