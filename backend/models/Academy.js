const mongoose = require("mongoose");

const academySchema = new mongoose.Schema({
  academyName: {
    type: String,
    required: true,
    trim: true,
  },
  sport: {
    type: String,
    required: true,
    trim: true,
  },
  fees: {
    type: Number,
    required: true,
    min: 0,
  },
  ageGroup: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  contact: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    trim: true,
    default:
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80",
  },
}, {
  timestamps: true,
});

// Add text index for faster search on common text fields
academySchema.index({ academyName: 'text', sport: 'text', address: 'text' });

// Add single-field indexes for frequent queries
academySchema.index({ sport: 1 });

module.exports = mongoose.model("Academy", academySchema);