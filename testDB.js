const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('DB connected successfully'))
  .catch(err => console.error('DB connection failed:', err));
