const dns = require('dns');

// Windows Node c-ares resolver can fail SRV lookups for MongoDB Atlas without explicit public DNS
if (process.platform === 'win32') {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const mongoose = require('mongoose');
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 5000;
const mongoURI = process.env.MONGODB_URI;

if (!mongoURI) {
    console.error('Error: MONGODB_URI is not defined in .env file.');
    process.exit(1);
}

mongoose
    .connect(mongoURI)
    .then(() => {
        console.log('Connected to MongoDB successfully!');
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
