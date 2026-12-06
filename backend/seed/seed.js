require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Provider = require("../models/Provider");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const Notification = require("../models/Notification");
const Counter = require("../models/Counter");

// Synthetic demo data only
const providerData = [
  { name: "Ayesha Khan", category: "Home Services", serviceTitle: "Home Deep Cleaning", price: 3500, area: "Gulshan-e-Iqbal", description: "Full home deep cleaning with eco-friendly products.", completedJobs: 24, ratingAverage: 4.8, ratingCount: 22 },
  { name: "Bilal Ahmed", category: "Home Services", serviceTitle: "AC Repair and Service", price: 2500, area: "DHA", description: "Split and window AC service, gas refill and repair.", completedJobs: 31, ratingAverage: 4.6, ratingCount: 28 },
  { name: "Dr. Sana Malik", category: "Health", serviceTitle: "Doctor Home Visit", price: 3000, area: "Clifton", description: "General physician home consultation.", completedJobs: 18, ratingAverage: 4.9, ratingCount: 16 },
  { name: "Hamza Raza", category: "Health", serviceTitle: "Lab Sample Collection", price: 1200, area: "North Nazimabad", description: "Blood sample collection at your door.", completedJobs: 12, ratingAverage: 4.5, ratingCount: 10 },
  { name: "Mariam Siddiqui", category: "Tutoring", serviceTitle: "Math and Physics Tutor", price: 1800, area: "Gulshan-e-Iqbal", description: "Matric and Intermediate one-to-one tutoring.", completedJobs: 40, ratingAverage: 4.7, ratingCount: 35 },
  { name: "Usman Tariq", category: "Bills", serviceTitle: "Utility Bill Payment Assistant", price: 500, area: "Saddar", description: "We pay your electricity, gas and internet bills for you.", completedJobs: 9, ratingAverage: 4.3, ratingCount: 8 },
];

mongoose
  .connect(process.env.MONGO_URI)
  .then(function () {
    return Promise.all([
      User.deleteMany({}),
      Provider.deleteMany({}),
      Booking.deleteMany({}),
      Payment.deleteMany({}),
      Notification.deleteMany({}),
      Counter.deleteMany({}),
    ]);
  })
  .then(function () {
    return Promise.all([
      bcrypt.hash("admin123", 10),
      bcrypt.hash("customer123", 10),
      bcrypt.hash("provider123", 10),
    ]);
  })
  .then(function (hashes) {
    const users = [
      { name: "Sahulat Admin", email: "admin@sahulat.com", password: hashes[0], role: "admin", area: "Saddar", walletBalance: 0 },
      { name: "Rafia Customer", email: "customer@sahulat.com", password: hashes[1], role: "customer", area: "Gulshan-e-Iqbal", phone: "03001234567", walletBalance: 20000 },
    ];
    providerData.forEach(function (item, index) {
      users.push({
        name: item.name,
        email: "provider" + (index + 1) + "@sahulat.com",
        password: hashes[2],
        role: "provider",
        area: item.area,
        walletBalance: 0,
      });
    });
    return User.insertMany(users);
  })
  .then(function (createdUsers) {
    // First 2 users are admin and customer, the rest are providers
    const providerUsers = createdUsers.slice(2);
    const providers = providerData.map(function (item, index) {
      return {
        user: providerUsers[index]._id,
        category: item.category,
        serviceTitle: item.serviceTitle,
        description: item.description,
        price: item.price,
        area: item.area,
        documents: [],
        status: "verified",
        completedJobs: item.completedJobs,
        ratingAverage: item.ratingAverage,
        ratingCount: item.ratingCount,
      };
    });
    return Provider.insertMany(providers);
  })
  .then(function () {
    console.log("Seed done.");
    console.log("Admin:    admin@sahulat.com / admin123");
    console.log("Customer: customer@sahulat.com / customer123");
    console.log("Provider: provider1@sahulat.com ... provider6@sahulat.com / provider123");
    process.exit(0);
  })
  .catch(function (error) {
    console.log("Seed failed:", error.message);
    process.exit(1);
  });
