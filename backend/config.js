require('dotenv').config();

const config = {
    JWT_SECRET: process.env.JWT_SECRET || 'a391e24685818ba8bc8f3d110da0bfea427eddb80ad7a57dd4199596ba84cc4bf9f610d2deb0878a624700de98b012c2c75354a6a70fbb007a15caaf225bfafd',
    MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wardrobe-wizardry',
    PORT: process.env.PORT || 3000,
    OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY
};

module.exports = config;
