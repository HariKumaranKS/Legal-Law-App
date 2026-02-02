const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

const Document = require('../models/Document');
const Case = require('../models/Case');
const TrialSession = require('../models/TrialSession');

router.get('/stats', authMiddleware, (req, res) => {
    Promise.all([
        Document.countDocuments({ user: req.user.id }),
        Case.countDocuments({ user: req.user.id, status: 'active' }),
        TrialSession.countDocuments({ user: req.user.id })
    ]).then(([documents, activeResearch, mockTrials]) => {
        res.json({
            documents,
            activeResearch,
            vectorUsage: '0%', // Placeholder until Pinecone stats integration
            mockTrials
        });
    }).catch(err => {
        console.error(err);
        res.status(500).send('Server Error');
    });
});

// Get User Profile Data
router.get('/user', authMiddleware, async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user.id).select('-password -verificationToken');

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        res.json({
            name: user.name,
            email: user.email,
            role: user.role,
            firmName: user.firmName,
            createdAt: user.createdAt,
            isVerified: user.isVerified
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
