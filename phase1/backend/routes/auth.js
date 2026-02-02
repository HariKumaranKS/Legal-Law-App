const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const crypto = require('crypto');
const validator = require('validator');

// Mock Transport for Demo (Replace with real SMTP in production)
// In a real app, you would use SendGrid, Gmail, etc.
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: 'harikumaran210@gmail.com',
        pass: 'ijnawnxtonxienyu'
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Register User (General or Firm)
router.post('/register', async (req, res) => {
    const { name, email, password, role, firmName } = req.body;

    try {
        if (!email || !validator.isEmail(email)) {
             return res.status(400).json({ msg: 'Please do enter a valid mail.' });
        }

        // Custom validation: Local part (before @) cannot be only numbers
        const localPart = email.split('@')[0];
        if (/^\d+$/.test(localPart)) {
            return res.status(400).json({ msg: 'Please do enter a valid mail.' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        // Generate verification token
        const verificationToken = crypto.randomBytes(20).toString('hex');

        user = new User({
            name,
            email,
            password,
            role: role || 'user',
            firmName: (role === 'firm') ? firmName : undefined,
            verificationToken
        });

        await user.save();

        // Send Verification Email
        const verificationUrl = `http://localhost:5173/verify/${verificationToken}`;

        const mailOptions = {
            from: 'harikumaran210@gmail.com', // Using the configured email
            to: email,
            subject: 'Verify your LegalBot Account',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h2 style="color: #0f172a; text-align: center;">Welcome to LegalBot</h2>
                    <p>Hello <strong>${name}</strong>,</p>
                    <p>Thank you for registering. Please confirm your email address to activate your account.</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Verify Email Address</a>
                    </div>
                    <p style="color: #64748b; font-size: 0.9em;">If the button above doesn't work, verify via this link: <br><a href="${verificationUrl}">${verificationUrl}</a></p>
                    <p style="color: #94a3b8; font-size: 0.8em; text-align: center; margin-top: 30px;">If you didn't create an account, you can safely ignore this email.</p>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log(`Verification email sent to ${email}`);
        } catch (emailError) {
            console.error('Error sending email:', emailError);
            console.log(`[FALLBACK] Verify Link: ${verificationUrl}`);
        }

        res.status(201).json({ msg: 'Registration successful. Please check your email to verify account.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Verify Email
router.post('/verify', async (req, res) => {
    const { token } = req.body;
    try {
        const user = await User.findOne({ verificationToken: token });
        if (!user) return res.status(400).json({ msg: 'Invalid token' });

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.json({ msg: 'Account verified successfully' });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

        if (!user.isVerified) return res.status(400).json({ msg: 'Please verify your email first' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 36000 }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { name: user.name, role: user.role, firmName: user.firmName } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
