const mongoose = require("mongoose");

// The MongoDB connection is opened by server.mern.js. This export keeps older
// local imports from failing while the application completes its MERN migration.
module.exports = mongoose.connection;
