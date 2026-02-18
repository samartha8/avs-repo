const mongoose = require('mongoose');

const clothingItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  category: { type: String, required: true }, // e.g., 'Tops', 'Bottoms'
  garmentType: { type: String }, // e.g., 'T-Shirt', 'Jeans'
  color: { type: String },
  material: { type: String },
  size: { type: String },
  imageUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ClothingItem', clothingItemSchema);
