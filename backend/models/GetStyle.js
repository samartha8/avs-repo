const mongoose = require('mongoose');

const outfitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: {
    Top: { type: mongoose.Schema.Types.ObjectId, ref: 'ClothingItem' },
    Bottom: { type: mongoose.Schema.Types.ObjectId, ref: 'ClothingItem' },
    Shoes: { type: mongoose.Schema.Types.ObjectId, ref: 'ClothingItem' },
    Outerwear: { type: mongoose.Schema.Types.ObjectId, ref: 'ClothingItem' },
    Accessories: { type: mongoose.Schema.Types.ObjectId, ref: 'ClothingItem' },
    // Handle potential future slots or dynamic keys? For now fixed schema is safer
  },
  occasion: { type: String },
  weather: { type: String }, // User preference (warm, cold, etc.)
  temperature: { type: Number },
  humidity: { type: Number },
  windSpeed: { type: Number },
  weatherDescription: { type: String },
  rating: { type: Number },
  feedback: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GetStyle', outfitSchema);
