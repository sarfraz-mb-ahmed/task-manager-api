// models/User.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// --- User Schema Definition ---
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  }
}, {
  timestamps: true // Automatically add createdAt and updatedAt fields
});

// --- Password Hashing Middleware ---
// This function runs before a new user document is saved.
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// --- Method to Compare Passwords ---
// This method is added to the user schema to easily compare passwords.
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// --- Create and Export the Model ---
// This line creates the model from the schema.
const User = mongoose.model('User', userSchema);

// This line exports the model so other files can use it.
module.exports = User;
