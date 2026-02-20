const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

// @route   GET /api/users/profile/:id
router.get('/profile/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('savedRecipes');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const recipes = await Recipe.find({ createdBy: user._id })
            .populate('createdBy', 'name avatar')
            .sort({ createdAt: -1 });

        res.json({
            user,
            recipes
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/users/profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, bio, avatar } = req.body;
        
        const user = await User.findById(req.userId);
        
        if (name) user.name = name;
        if (bio) user.bio = bio;
        if (avatar) user.avatar = avatar;

        await user.save();
        
        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/users/save-recipe/:recipeId
router.post('/save-recipe/:recipeId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        const recipeId = req.params.recipeId;

        const saveIndex = user.savedRecipes.indexOf(recipeId);
        
        if (saveIndex === -1) {
            user.savedRecipes.push(recipeId);
        } else {
            user.savedRecipes.splice(saveIndex, 1);
        }

        await user.save();
        
        res.json({ savedRecipes: user.savedRecipes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;