const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); // Required to connect to your DB
require('dotenv').config();

const app = express();

// 1. Middleware
app.use(cors({
    origin: 'https://frontend-vercel-rho-bay.vercel.app',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json());

// 2. Database Connection (Required for your controllers to work)
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB Cluster'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 3. Import Routes
const authRoutes = require('./routes/authRoutes');
const fileRoutes = require('./routes/fileRoutes');
const adminRoutes = require('./routes/adminRoutes');

// 4. Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/admin', adminRoutes);

// 5. Health Check Route
app.get('/', (req, res) => {
    res.send("Mini Drive Backend is Live!");
});

// 6. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server started on port ${PORT}`);
});