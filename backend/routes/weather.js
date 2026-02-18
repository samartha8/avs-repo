const express = require('express');
const router = express.Router();
const config = require('../config');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET api/weather/current
// @desc    Get current weather for coordinates
// @access  Private
router.get('/current', authMiddleware, async (req, res) => {
    try {
        const { lat, lon, city } = req.query;

        let url;
        const apiKey = config.OPENWEATHER_API_KEY;

        if (city) {
            url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
        } else if (lat && lon) {
            url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        } else {
            return res.status(400).json({ message: 'Latitude/Longitude or City name is required' });
        }

        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            res.json({
                temp: data.main.temp,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed * 3.6, // Convert m/s to km/h
                description: data.weather[0].description,
                icon: data.weather[0].icon
            });
        } else {
            res.status(response.status).json({ message: data.message || 'Error fetching weather' });
        }
    } catch (error) {
        console.error('Weather route error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
