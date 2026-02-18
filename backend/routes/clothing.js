const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ClothingItem = require('../models/ClothingItem');
const authMiddleware = require('../middleware/authMiddleware');

// Multer configuration for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Example: 1623456789.jpg
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        console.log(`File rejected: ${file.originalname}, mimetype: ${file.mimetype}`);
        req.fileValidationError = 'Only image files (jpeg, jpg, png, webp) are allowed!';
        cb(null, false);
    }
});

// @route   POST api/clothing/upload
// @desc    Upload a new clothing item with image
// @access  Private
router.post('/upload', authMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { name, category, color, size, garmentType, material } = req.body;

        if (req.fileValidationError) {
            return res.status(400).json({ message: req.fileValidationError });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // Create relative URL for the image
        const imageUrl = `/uploads/${req.file.filename}`;

        const newItem = new ClothingItem({
            userId: req.user.id || req.user.userId,
            name,
            category,
            garmentType,
            color,
            material,
            size,
            imageUrl
        });

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error during upload', error: error.message });
    }
});

// @route   GET api/clothing
// @desc    Get all clothing items for the logged-in user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
    try {
        const items = await ClothingItem.find({ userId: req.user.id || req.user.userId });
        res.json(items);
    } catch (error) {
        console.error('Fetch items error:', error);
        res.status(500).json({ message: 'Server error fetching items' });
    }
});

// @route   DELETE api/clothing/:id
// @desc    Delete a clothing item
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const item = await ClothingItem.findOne({ _id: req.params.id, userId: req.user.id || req.user.userId });

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        await item.deleteOne();
        res.json({ message: 'Item removed' });
    } catch (error) {
        console.error('Delete item error:', error);
        res.status(500).json({ message: 'Server error deleting item' });
    }
});

module.exports = router;
