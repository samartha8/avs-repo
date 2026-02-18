const express = require('express');
const router = express.Router();
const GetStyle = require('../models/GetStyle');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST api/get-style
// @desc    Save a generated style recommendation
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
    try {
        console.log("Received save style request:", req.body);
        const { items, occasion, weather, temperature, humidity, windSpeed, weatherDescription } = req.body;

        if (!items) {
            console.log("Error: items missing");
            return res.status(400).json({ message: 'Style items are required' });
        }

        const newStyle = new GetStyle({
            userId: req.user.id || req.user.userId,
            items,
            occasion,
            weather,
            temperature,
            humidity,
            windSpeed,
            weatherDescription
        });

        const savedStyle = await newStyle.save();
        console.log("Style saved successfully:", savedStyle._id);
        res.status(201).json(savedStyle);
    } catch (error) {
        console.error('Save style error:', error);
        res.status(500).json({ message: 'Server error saving style', error: error.message });
    }
});

// @route   PUT api/get-style/:id
// @desc    Update style rating and feedback
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { rating, feedback } = req.body;
        const style = await GetStyle.findById(req.params.id);

        if (!style) {
            return res.status(404).json({ message: 'Style not found' });
        }

        // Check user
        if (style.userId.toString() !== (req.user.id || req.user.userId)) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        if (rating) style.rating = rating;
        if (feedback) style.feedback = feedback;

        await style.save();
        res.json(style);
    } catch (error) {
        console.error('Update style error:', error);
        res.status(500).json({ message: 'Server error updating style' });
    }
});

// @route   GET api/get-style
// @desc    Get all saved styles for user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
    try {
        const styles = await GetStyle.find({ userId: req.user.id || req.user.userId })
            .sort({ createdAt: -1 })
            .populate('items.Top')
            .populate('items.Bottom')
            .populate('items.Shoes')
            .populate('items.Outerwear')
            .populate('items.Accessories');

        res.json(styles);
    } catch (error) {
        console.error('Fetch styles error:', error);
        res.status(500).json({ message: 'Server error fetching styles' });
    }
});

module.exports = router;
