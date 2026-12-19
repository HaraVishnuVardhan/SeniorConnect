import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import Answer from '../src/models/Answer.js';
import Connection from '../src/models/Connection.js';
import Conversation from '../src/models/Conversation.js';
import Doubt from '../src/models/Doubt.js';
import Message from '../src/models/Message.js';
import Resource from '../src/models/Resource.js';
import RosterEntry from '../src/models/RosterEntry.js';
import User from '../src/models/User.js';

const DEMO_PASSWORD = 'seniorconnect-demo';

const students = [
  ['AM.EN.U4EEE22001', 'Meera Iyer', 'Power systems, MATLAB, placements', 'Senior who enjoys helping with core subjects.'],
  ['AM.EN.U4ELC22014', 'Rohan Menon', 'Embedded C, PCB design, IoT', 'Open to reviewing embedded projects.'],
  ['AM.EN.U4EEE23008', 'Nithya Raj', 'Control systems, Python, signals', 'Happy to discuss labs and internships.'],
  ['AM.EN.U4ELC23021', 'Karthik S', 'VLSI, Verilog, digital design', 'Ask me about hardware roadmaps.'],
  ['AM.EN.U4ELC24049', 'Aarav Raman', 'Python, Arduino, circuit analysis', 'Building and learning with the EEE + ELC community.'],
  ['AM.EN.U4EEE24017', 'Diya Krishnan', 'Machines, AutoCAD, public speaking', 'Interested in renewable energy projects.'],
  ['AM.EN.U4ELC25009', 'Ishaan Paul', 'C++, web development, robotics', 'First-year ELC student learning the basics.'],
  ['AM.EN.U4EEE25012', 'Sara Khan', 'Physics, electronics, design', 'Curious about circuits and campus life.'],
];

const personKey = (first, second) => [first._id.toString(), second._id.toString()].sort().join(':');

const upsertDemoStudent = async ([rollNumber, name, skills, bio]) => {
  const department = rollNumber.slice(8, 11);
  const batchYear = 2000 + Number(rollNumber.slice(11, 13));
  let roster = await RosterEntry.findOne({ rollNumber }).select('+passwordHash');
  if (!roster) {
    roster = await RosterEntry.create({
      rollNumber,
      fullName: name,
      department,
      batchYear,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 12),
      active: true,
    });
  }
  let user = await User.findOne({ roster: roster._id });
  if (!user) {
    user = await User.create({
      roster: roster._id,
      rollNumber,
      name,
      department,
      batchYear,
      profile: { bio, skills: skills.split(', ').map((skill) => skill.trim()), interests: ['Peer learning', 'EEE + ELC community'] },
    });
    roster.claimedBy = user._id;
    await roster.save();
  }
  return user;
};

const run = async () => {
  await connectDatabase();
  if (process.argv.includes('--reset')) {
    await Promise.all([
      Message.deleteMany({}), Conversation.deleteMany({}), Connection.deleteMany({}), Answer.deleteMany({}), Doubt.deleteMany({}), Resource.deleteMany({}), User.deleteMany({}), RosterEntry.deleteMany({}),
    ]);
    console.log('Demo database reset.');
  }

  const demoUsers = [];
  for (const student of students) demoUsers.push(await upsertDemoStudent(student));
  const byRoll = new Map(demoUsers.map((user) => [user.rollNumber, user]));
  const current = byRoll.get('AM.EN.U4ELC24049');
  const senior = byRoll.get('AM.EN.U4ELC23021');
  const otherSenior = byRoll.get('AM.EN.U4EEE23008');

  current.role = 'admin';
  await current.save();

  let connection = await Connection.findOne({ requester: current._id, recipient: senior._id });
  if (!connection) connection = await Connection.create({ requester: current._id, recipient: senior._id, status: 'accepted', respondedAt: new Date() });
  const key = personKey(current, senior);
  let conversation = await Conversation.findOne({ participantKey: key });
  if (!conversation) {
    conversation = await Conversation.create({ participantKey: key, participants: [current._id, senior._id], lastMessageText: 'Feel free to ask about digital design!', lastMessageAt: new Date() });
    await Message.create({ conversation: conversation._id, sender: senior._id, body: 'Welcome to SeniorConnect! Feel free to ask about digital design or project ideas.', readBy: [senior._id] });
  }

  let doubt = await Doubt.findOne({ title: 'How should I start preparing for Signals and Systems?' });
  if (!doubt) {
    doubt = await Doubt.create({
      author: current._id,
      title: 'How should I start preparing for Signals and Systems?',
      body: 'I understand the basic continuous-time signal concepts, but I am unsure which topics to prioritize before the first internal assessment.',
      tags: ['Signals', 'Semester 3', 'Study plan'],
      course: 'Signals and Systems',
      branchScope: 'Both',
      upvotes: [senior._id],
    });
    const answer = await Answer.create({ doubt: doubt._id, author: otherSenior._id, body: 'Start with signal classifications, transformations, convolution, and the intuition behind LTI systems. Solve one small set of numerical problems after each concept instead of reading the entire unit first.', upvotes: [current._id, senior._id] });
    doubt.acceptedAnswer = answer._id;
    doubt.answerCount = 1;
    await doubt.save();
  }

  const resourceExists = await Resource.exists({ title: 'Network Theory — 2023 PYQ Set' });
  if (!resourceExists) {
    await Resource.create({
      uploader: senior._id,
      title: 'Network Theory — 2023 PYQ Set',
      description: 'Question paper index and my topic-wise revision notes. Please use only material you are authorized to share.',
      type: 'PYQ',
      subject: 'Network Theory',
      semester: 3,
      branchScope: 'Both',
      batchYear: 2023,
      tags: ['PYQ', 'Networks', 'Revision'],
      externalUrl: 'https://example.edu/resources/network-theory-pyq',
      moderationStatus: 'approved',
    });
  }

  console.log(`Seeded ${demoUsers.length} verified students. Demo login: AM.EN.U4ELC24049 / ${DEMO_PASSWORD}`);
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
