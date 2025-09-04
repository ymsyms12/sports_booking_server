const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config();

async function run() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI missing');
    await mongoose.connect(uri);
    console.log('Connected to DB');

    const name = process.env.SUPER_ADMIN_NAME || 'Owner';
    const email = process.env.SUPER_ADMIN_EMAIL || 'owner@example.com';
    const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeMe123!';

    let user = await User.findOne({ email });
    if (user) {
      user.role = 'super_admin';
      await user.save();
      console.log('Existing user promoted to super_admin:', email);
    } else {
      const hashed = await bcrypt.hash(password, 10);
      user = await User.create({ name, email, password: hashed, role: 'super_admin' });
      console.log('Super admin created:', email);
    }
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
    console.log('Done.');
    process.exit(0);
  }
}

run();