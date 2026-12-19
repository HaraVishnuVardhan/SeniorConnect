import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import RosterEntry from '../src/models/RosterEntry.js';
import User from '../src/models/User.js';
import { parseRollNumber } from '../src/utils/rollNumber.js';

const [rosterFile, adminRollInput] = process.argv.slice(2);

if (!rosterFile || !adminRollInput) {
  console.error('Usage: node scripts/bootstrap-roster.js <private-roster.json> <admin-college-id>');
  process.exit(1);
}

const normaliseRow = (row, index) => {
  const parsed = parseRollNumber(row.rollNumber);
  if (!parsed) throw new Error(`Row ${index + 1} has an invalid EEE/ELC college ID.`);
  if (!String(row.fullName || '').trim()) throw new Error(`Row ${index + 1} is missing fullName.`);
  if (String(row.activationPassword || '').length < 8) throw new Error(`Row ${index + 1} needs an activationPassword of at least 8 characters.`);
  return { ...parsed, fullName: String(row.fullName).trim(), activationPassword: String(row.activationPassword), active: row.active !== false };
};

async function run() {
  const absoluteFile = path.resolve(rosterFile);
  const raw = await fs.readFile(absoluteFile, 'utf8');
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('The roster JSON must be a non-empty array.');
  const entries = rows.map(normaliseRow);
  const admin = parseRollNumber(adminRollInput);
  if (!admin) throw new Error('The specified administrator college ID is invalid.');
  if (!entries.some((entry) => entry.rollNumber === admin.rollNumber)) throw new Error('The administrator college ID must appear in the private roster file.');

  await connectDatabase();
  for (const entry of entries) {
    const existing = await RosterEntry.findOne({ rollNumber: entry.rollNumber }).select('+passwordHash');
    if (existing) {
      existing.fullName = entry.fullName;
      existing.department = entry.department;
      existing.batchYear = entry.batchYear;
      existing.active = entry.active;
      if (!existing.claimedBy) existing.passwordHash = await bcrypt.hash(entry.activationPassword, 12);
      await existing.save();
    } else {
      await RosterEntry.create({
        rollNumber: entry.rollNumber,
        fullName: entry.fullName,
        department: entry.department,
        batchYear: entry.batchYear,
        active: entry.active,
        passwordHash: await bcrypt.hash(entry.activationPassword, 12),
      });
    }
  }

  const adminRoster = await RosterEntry.findOne({ rollNumber: admin.rollNumber });
  let adminUser = await User.findOne({ roster: adminRoster._id });
  if (!adminUser) {
    adminUser = await User.create({
      roster: adminRoster._id,
      rollNumber: adminRoster.rollNumber,
      name: adminRoster.fullName,
      department: adminRoster.department,
      batchYear: adminRoster.batchYear,
      role: 'admin',
    });
    adminRoster.claimedBy = adminUser._id;
    await adminRoster.save();
  } else if (adminUser.role !== 'admin') {
    adminUser.role = 'admin';
    await adminUser.save();
  }

  console.log(`Imported ${entries.length} roster entries and prepared ${admin.rollNumber} as the initial administrator.`);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(`Bootstrap failed: ${error.message}`);
  await mongoose.disconnect();
  process.exit(1);
});
