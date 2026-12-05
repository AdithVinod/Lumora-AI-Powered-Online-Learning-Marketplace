import 'dotenv/config';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});