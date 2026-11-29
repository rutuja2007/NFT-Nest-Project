const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { utils } = require('ethers');

// @desc    Get user nonce or create user if not exists
// @route   GET /api/auth/nonce/:walletAddress
exports.getNonce = async (req, res) => {
    try {
        const { walletAddress } = req.params;
        if (!walletAddress) {
            return res.status(400).json({ message: 'Wallet address is required' });
        }

        let user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });

        // Registration: Create user if they don't exist
        if (!user) {
            user = new User({
                walletAddress: walletAddress.toLowerCase(),
            });
            await user.save();
        }

        res.status(200).json({ nonce: user.nonce });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Verify signature and login user
// @route   POST /api/auth/verify
exports.verifySignature = async (req, res) => {
    try {
        const { walletAddress, signature } = req.body;

        if (!walletAddress || !signature) {
            return res.status(400).json({ message: 'Wallet address and signature are required' });
        }

        const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });

        if (!user) {
            return res.status(404).json({ message: 'User not found. Please get nonce first.' });
        }

        // Verify the signature
        const message = `Signing into NFTNest with nonce: ${user.nonce}`;
        const recoveredAddress = utils.verifyMessage(message, signature);

        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
            return res.status(401).json({ message: 'Invalid signature' });
        }

        // Authentication Successful:
        // 1. Change the nonce (prevent replay attacks)
        user.nonce = Math.floor(Math.random() * 1000000).toString();
        await user.save();

        // 2. Generate JWT
        const token = jwt.sign(
            { id: user._id, walletAddress: user.walletAddress, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            token,
            user: {
                id: user._id,
                walletAddress: user.walletAddress,
                role: user.role,
                username: user.username
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during verification' });
    }
};
