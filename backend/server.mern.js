require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("./models/User");
const Doubt = require("./models/Doubt");
const Answer = require("./models/Answer");
const Resource = require("./models/Resource");
const Listing = require("./models/Listing");
const { deriveBatchYear, studyYearFor } = require("./utils/roll");

const app = express();
const port = Number(process.env.PORT || 5000);
const jwtSecret = process.env.JWT_SECRET || "change-this-development-secret";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "1mb" }));

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function serializeUser(user) {
  const studyYear = studyYearFor(user.batchYear);
  return {
    id: String(user._id),
    rollNo: user.rollNo,
    name: user.name,
    batchYear: user.batchYear,
    studyYear,
    communityRole: studyYear === 1 ? "Junior" : "Senior",
    createdAt: user.createdAt
  };
}

function serializePublicUser(user) {
  if (!user) return null;
  const studyYear = studyYearFor(user.batchYear);
  return {
    id: String(user._id),
    name: user.name,
    batchYear: user.batchYear,
    studyYear,
    communityRole: studyYear === 1 ? "Junior" : "Senior"
  };
}

function serializeDoubt(doubt, answerCount = 0) {
  return {
    id: String(doubt._id),
    questionText: doubt.questionText,
    subject: doubt.subject || "General",
    status: doubt.status,
    isPublic: doubt.isPublic,
    askedBy: serializePublicUser(doubt.askedBy),
    taggedSenior: serializePublicUser(doubt.taggedSenior),
    answerCount,
    createdAt: doubt.createdAt,
    updatedAt: doubt.updatedAt
  };
}

function serializeAnswer(answer) {
  return {
    id: String(answer._id),
    answerText: answer.answerText,
    answeredBy: serializePublicUser(answer.answeredBy),
    createdAt: answer.createdAt
  };
}

function serializeResource(resource) {
  return {
    id: String(resource._id),
    title: resource.title,
    description: resource.description,
    resourceType: resource.resourceType,
    url: resource.url,
    minimumBatchYear: resource.minimumBatchYear,
    uploadedBy: serializePublicUser(resource.uploadedBy),
    createdAt: resource.createdAt
  };
}

function serializeListing(listing) {
  return {
    id: String(listing._id),
    title: listing.title,
    description: listing.description,
    price: listing.price,
    category: listing.category,
    itemCondition: listing.itemCondition,
    imageUrl: listing.imageUrl,
    contactInfo: listing.contactInfo,
    status: listing.status,
    seller: serializePublicUser(listing.seller),
    createdAt: listing.createdAt,
    updatedAt: listing.updatedAt
  };
}

function signUser(user) {
  return jwt.sign({ userId: String(user._id) }, jwtSecret, { expiresIn: "8h" });
}

function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  if (!token) return res.status(401).json({ message: "Access token required." });
  try {
    req.userId = jwt.verify(token, jwtSecret).userId;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or has expired." });
  }
}

function isValidId(value) {
  return mongoose.isObjectIdOrHexString(value);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

async function doubtsWithCounts(doubts) {
  const ids = doubts.map((doubt) => doubt._id);
  if (!ids.length) return [];
  const answerGroups = await Answer.aggregate([
    { $match: { doubt: { $in: ids } } },
    { $group: { _id: "$doubt", count: { $sum: 1 } } }
  ]);
  const countByDoubt = new Map(answerGroups.map((group) => [String(group._id), group.count]));
  return doubts.map((doubt) => serializeDoubt(doubt, countByDoubt.get(String(doubt._id)) || 0));
}

app.get("/api/health", (req, res) => res.json({
  status: "ok",
  database: mongoose.connection.readyState === 1 ? "connected" : "connecting"
}));

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const rollNo = String(req.body.rollNo || "").trim().toUpperCase();
  const name = String(req.body.name || "").trim();
  const password = String(req.body.password || "");
  const batchYear = deriveBatchYear(rollNo);
  if (!rollNo || !name || password.length < 8 || !batchYear) {
    return res.status(400).json({ message: "Enter your name, a valid roll number, and a password of at least 8 characters." });
  }
  const existing = await User.exists({ rollNo });
  if (existing) return res.status(409).json({ message: "An account with this roll number already exists." });
  const user = await User.create({ rollNo, name, passwordHash: await bcrypt.hash(password, 12), batchYear });
  return res.status(201).json({ token: signUser(user), user: serializeUser(user) });
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const rollNo = String(req.body.rollNo || "").trim().toUpperCase();
  const user = await User.findOne({ rollNo });
  if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.passwordHash))) {
    return res.status(401).json({ message: "That roll number or password is not correct." });
  }
  return res.json({ token: signUser(user), user: serializeUser(user) });
}));

app.get("/api/auth/me", authenticateToken, asyncRoute(async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) return res.status(404).json({ message: "Account not found." });
  return res.json({ user: serializeUser(user) });
}));

app.get("/api/users/seniors", authenticateToken, asyncRoute(async (req, res) => {
  const viewer = await User.findById(req.userId).lean();
  if (!viewer) return res.status(404).json({ message: "Account not found." });
  const seniors = await User.find({ batchYear: { $lt: viewer.batchYear } }).sort({ batchYear: 1, name: 1 }).lean();
  return res.json({ users: seniors.map(serializePublicUser) });
}));

app.get("/api/dashboard", authenticateToken, asyncRoute(async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) return res.status(404).json({ message: "Account not found." });
  const [openDoubts, taggedForYou, activeListings, recent] = await Promise.all([
    Doubt.countDocuments({ askedBy: user._id, status: { $ne: "resolved" } }),
    Doubt.countDocuments({ taggedSenior: user._id, status: { $ne: "resolved" } }),
    Listing.countDocuments({ seller: user._id, status: "active" }),
    Doubt.find({ $or: [{ askedBy: user._id }, { taggedSenior: user._id }] })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("askedBy", "name batchYear")
      .populate("taggedSenior", "name batchYear")
      .lean()
  ]);
  return res.json({
    user: serializeUser(user),
    openDoubts,
    taggedForYou,
    activeListings,
    recentDoubts: await doubtsWithCounts(recent)
  });
}));

app.get("/api/doubts", authenticateToken, asyncRoute(async (req, res) => {
  const filter = { isPublic: true };
  if (["open", "answered", "resolved"].includes(req.query.status)) filter.status = req.query.status;
  const doubts = await Doubt.find(filter)
    .sort({ status: 1, createdAt: -1 })
    .populate("askedBy", "name batchYear")
    .populate("taggedSenior", "name batchYear")
    .lean();
  return res.json({ doubts: await doubtsWithCounts(doubts) });
}));

app.post("/api/doubts", authenticateToken, asyncRoute(async (req, res) => {
  const questionText = String(req.body.questionText || "").trim();
  const subject = String(req.body.subject || "General").trim().slice(0, 100) || "General";
  const taggedSeniorId = req.body.taggedSeniorId ? String(req.body.taggedSeniorId) : null;
  if (!questionText || questionText.length > 3000) {
    return res.status(400).json({ message: "Write a public doubt of up to 3,000 characters." });
  }
  const author = await User.findById(req.userId).lean();
  if (!author) return res.status(404).json({ message: "Account not found." });
  let taggedSenior = null;
  if (taggedSeniorId) {
    if (!isValidId(taggedSeniorId)) return res.status(400).json({ message: "Choose a valid senior or leave the field blank." });
    taggedSenior = await User.findById(taggedSeniorId).lean();
    if (!taggedSenior || taggedSenior.batchYear >= author.batchYear) {
      return res.status(403).json({ message: "You can tag only a student from an earlier batch." });
    }
  }
  const doubt = await Doubt.create({
    questionText,
    subject,
    isPublic: true,
    askedBy: author._id,
    taggedSenior: taggedSenior?._id || null
  });
  const populated = await Doubt.findById(doubt._id)
    .populate("askedBy", "name batchYear")
    .populate("taggedSenior", "name batchYear")
    .lean();
  return res.status(201).json({ doubt: serializeDoubt(populated) });
}));

app.get("/api/doubts/:id", authenticateToken, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Doubt not found." });
  const doubt = await Doubt.findOne({ _id: req.params.id, isPublic: true })
    .populate("askedBy", "name batchYear")
    .populate("taggedSenior", "name batchYear")
    .lean();
  if (!doubt) return res.status(404).json({ message: "Doubt not found." });
  const answers = await Answer.find({ doubt: doubt._id })
    .sort({ createdAt: 1 })
    .populate("answeredBy", "name batchYear")
    .lean();
  return res.json({ doubt: serializeDoubt(doubt, answers.length), answers: answers.map(serializeAnswer) });
}));

app.post("/api/doubts/:id/answers", authenticateToken, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Doubt not found." });
  const answerText = String(req.body.answerText || "").trim();
  if (!answerText || answerText.length > 5000) {
    return res.status(400).json({ message: "Write an answer of up to 5,000 characters." });
  }
  const doubt = await Doubt.findOne({ _id: req.params.id, isPublic: true });
  if (!doubt) return res.status(404).json({ message: "Doubt not found." });
  if (doubt.status === "resolved") return res.status(400).json({ message: "This doubt is already marked as resolved." });
  const answer = await Answer.create({ answerText, answeredBy: req.userId, doubt: doubt._id });
  if (doubt.status === "open") {
    doubt.status = "answered";
    await doubt.save();
  }
  const populated = await Answer.findById(answer._id).populate("answeredBy", "name batchYear").lean();
  return res.status(201).json({ answer: serializeAnswer(populated) });
}));

app.patch("/api/doubts/:id/status", authenticateToken, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Doubt not found." });
  const status = req.body.status;
  if (!["open", "resolved"].includes(status)) return res.status(400).json({ message: "Use open or resolved as the doubt status." });
  const doubt = await Doubt.findOneAndUpdate(
    { _id: req.params.id, askedBy: req.userId },
    { status },
    { new: true }
  ).populate("askedBy", "name batchYear").populate("taggedSenior", "name batchYear").lean();
  if (!doubt) return res.status(403).json({ message: "Only the student who posted this doubt can update it." });
  return res.json({ doubt: serializeDoubt(doubt) });
}));

app.get("/api/resources", authenticateToken, asyncRoute(async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) return res.status(404).json({ message: "Account not found." });
  const resources = await Resource.find({
    $or: [{ minimumBatchYear: null }, { minimumBatchYear: { $lte: user.batchYear } }]
  }).sort({ createdAt: -1 }).populate("uploadedBy", "name batchYear").lean();
  return res.json({ resources: resources.map(serializeResource) });
}));

app.post("/api/resources", authenticateToken, asyncRoute(async (req, res) => {
  const title = String(req.body.title || "").trim();
  const resourceType = String(req.body.resourceType || "").trim();
  const url = String(req.body.url || "").trim();
  const description = String(req.body.description || "").trim();
  const minimumBatchYear = req.body.minimumBatchYear === "" || req.body.minimumBatchYear == null
    ? null
    : Number(req.body.minimumBatchYear);
  if (!title || !resourceType || !isHttpUrl(url)) {
    return res.status(400).json({ message: "Add a title, type, and a valid http(s) link." });
  }
  if (description.length > 3000 || (minimumBatchYear && (!Number.isInteger(minimumBatchYear) || minimumBatchYear < 2000 || minimumBatchYear > 2100))) {
    return res.status(400).json({ message: "Check the resource description and minimum batch year." });
  }
  const resource = await Resource.create({ title, resourceType, url, description, minimumBatchYear, uploadedBy: req.userId });
  const populated = await Resource.findById(resource._id).populate("uploadedBy", "name batchYear").lean();
  return res.status(201).json({ resource: serializeResource(populated) });
}));

app.get("/api/marketplace", authenticateToken, asyncRoute(async (req, res) => {
  const listings = await Listing.find({ $or: [{ status: "active" }, { seller: req.userId }] })
    .sort({ createdAt: -1 })
    .populate("seller", "name batchYear")
    .lean();
  return res.json({ listings: listings.map(serializeListing) });
}));

app.post("/api/marketplace", authenticateToken, asyncRoute(async (req, res) => {
  const title = String(req.body.title || "").trim();
  const description = String(req.body.description || "").trim();
  const category = String(req.body.category || "").trim();
  const itemCondition = String(req.body.itemCondition || "Good").trim();
  const contactInfo = String(req.body.contactInfo || "").trim();
  const imageUrl = String(req.body.imageUrl || "").trim();
  const price = Number(req.body.price);
  if (!title || !description || !category || !itemCondition || !contactInfo || !Number.isFinite(price) || price < 0 || price > 10000000) {
    return res.status(400).json({ message: "Add a title, description, category, valid price, condition, and contact information." });
  }
  if (imageUrl && !isHttpUrl(imageUrl)) return res.status(400).json({ message: "Image links must begin with http:// or https://." });
  const listing = await Listing.create({ title, description, category, itemCondition, contactInfo, imageUrl, price, seller: req.userId });
  const populated = await Listing.findById(listing._id).populate("seller", "name batchYear").lean();
  return res.status(201).json({ listing: serializeListing(populated) });
}));

app.patch("/api/marketplace/:id/status", authenticateToken, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: "Listing not found." });
  const status = req.body.status;
  if (!["active", "sold"].includes(status)) return res.status(400).json({ message: "Use active or sold as the listing status." });
  const listing = await Listing.findOneAndUpdate(
    { _id: req.params.id, seller: req.userId },
    { status },
    { new: true }
  ).populate("seller", "name batchYear").lean();
  if (!listing) return res.status(403).json({ message: "Only the seller can update this listing." });
  return res.json({ listing: serializeListing(listing) });
}));

const clientDist = path.join(__dirname, "..", "frontend", "dist");
const clientIndex = path.join(clientDist, "index.html");
if (fs.existsSync(clientIndex)) {
  app.use(express.static(clientDist));
  app.use((req, res) => res.sendFile(clientIndex));
}

app.use((error, req, res, next) => {
  if (error?.code === 11000) return res.status(409).json({ message: "That roll number is already registered." });
  if (error instanceof mongoose.Error.CastError) return res.status(400).json({ message: "One of the submitted values is invalid." });
  console.error(error);
  return res.status(500).json({ message: "Something went wrong. Please try again." });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/seniorconnect";
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log("SeniorConnect API is running at http://localhost:" + port));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });
}

module.exports = { app, start, serializeUser };
