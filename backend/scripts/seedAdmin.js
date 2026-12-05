import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

const run = async () => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first');
    process.exit(1);
  }

  await mongoose.connect(uri);

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    console.log('A user with that email already exists. Nothing changed.');
  } else {
    await User.create({
      name: ADMIN_NAME || 'Lumora Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD, // hashed by the pre-save hook
      roles: ['admin'],
    });
    console.log('Admin created');
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});