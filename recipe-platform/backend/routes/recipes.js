const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

// Configure multer for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// @route   POST /api/recipes
// @desc    Create a recipe
// @access  Private
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const {
            title,
            description,
            ingredients,
            instructions,
            prepTime,
            cookTime,
            servings,
            difficulty,
            category
        } = req.body;

        // Parse arrays from string if needed
        const ingredientsArray = Array.isArray(ingredients) 
            ? ingredients 
            : JSON.parse(ingredients);
        
        const instructionsArray = Array.isArray(instructions) 
            ? instructions 
            : JSON.parse(instructions);

        const recipe = new Recipe({
            title,
            description,
            ingredients: ingredientsArray,
            instructions: instructionsArray,
            prepTime: parseInt(prepTime),
            cookTime: parseInt(cookTime),
            servings: parseInt(servings),
            difficulty,
            category,
            imageUrl: req.file ? req.file.filename : 'default-recipe.jpg',
            createdBy: req.userId
        });

        await recipe.save();

        // Populate creator info
        await recipe.populate('createdBy', 'name avatar');

        res.status(201).json(recipe);
    } catch (error) {
        console.error('Error creating recipe:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/recipes
// @desc    Get all recipes with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, difficulty, search, sort } = req.query;
        
        // Build filter object
        let filter = {};
        if (category) filter.category = category;
        if (difficulty) filter.difficulty = difficulty;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Build sort object
        let sortOption = { createdAt: -1 }; // default: newest first
        if (sort === 'popular') sortOption = { likes: -1 };
        if (sort === 'rating') sortOption = { averageRating: -1 };

        const recipes = await Recipe.find(filter)
            .populate('createdBy', 'name avatar')
            .sort(sortOption)
            .limit(20);

        res.json(recipes);
    } catch (error) {
        console.error('Error fetching recipes:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/recipes/:id
// @desc    Get single recipe
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        console.log('Fetching recipe with ID:', req.params.id);
        
        // Check if ID is valid MongoDB ObjectId
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid recipe ID format' });
        }

        const recipe = await Recipe.findById(req.params.id)
            .populate('createdBy', 'name avatar bio');

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Try to populate comments if they exist
        try {
            await recipe.populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'name avatar'
                }
            });
        } catch (err) {
            console.log('Comments not populated:', err.message);
        }

        res.json(recipe);
    } catch (error) {
        console.error('Error in GET /api/recipes/:id:', error);
        res.status(500).json({ 
            message: 'Server error', 
            error: error.message 
        });
    }
});

// @route   PUT /api/recipes/:id
// @desc    Update a recipe
// @access  Private
router.put('/:id', auth, upload.single('image'), async (req, res) => {
    try {
        let recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Check if user owns the recipe
        if (recipe.createdBy.toString() !== req.userId) {
            return res.status(403).json({ message: 'Not authorized to update this recipe' });
        }

        const {
            title,
            description,
            ingredients,
            instructions,
            prepTime,
            cookTime,
            servings,
            difficulty,
            category
        } = req.body;

        // Update fields
        if (title) recipe.title = title;
        if (description) recipe.description = description;
        if (ingredients) {
            recipe.ingredients = Array.isArray(ingredients) 
                ? ingredients 
                : JSON.parse(ingredients);
        }
        if (instructions) {
            recipe.instructions = Array.isArray(instructions) 
                ? instructions 
                : JSON.parse(instructions);
        }
        if (prepTime) recipe.prepTime = parseInt(prepTime);
        if (cookTime) recipe.cookTime = parseInt(cookTime);
        if (servings) recipe.servings = parseInt(servings);
        if (difficulty) recipe.difficulty = difficulty;
        if (category) recipe.category = category;
        if (req.file) recipe.imageUrl = req.file.filename;

        await recipe.save();
        await recipe.populate('createdBy', 'name avatar');

        res.json(recipe);
    } catch (error) {
        console.error('Error updating recipe:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/recipes/:id
// @desc    Delete a recipe
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Check if user owns the recipe
        if (recipe.createdBy.toString() !== req.userId) {
            return res.status(403).json({ message: 'Not authorized to delete this recipe' });
        }

        // Delete all comments associated with this recipe
        await Comment.deleteMany({ recipe: recipe._id });

        // Delete the recipe
        await recipe.deleteOne();

        res.json({ message: 'Recipe deleted successfully' });
    } catch (error) {
        console.error('Error deleting recipe:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/recipes/:id/like
// @desc    Like/unlike a recipe
// @access  Private
router.put('/:id/like', auth, async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Check if already liked
        const likeIndex = recipe.likes.indexOf(req.userId);
        
        if (likeIndex === -1) {
            // Like recipe
            recipe.likes.push(req.userId);
        } else {
            // Unlike recipe
            recipe.likes.splice(likeIndex, 1);
        }

        await recipe.save();
        
        res.json({ 
            likes: recipe.likes.length, 
            liked: likeIndex === -1 
        });
    } catch (error) {
        console.error('Error liking recipe:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/recipes/:id/rate
// @desc    Rate a recipe
// @access  Private
router.post('/:id/rate', auth, async (req, res) => {
    try {
        const { rating } = req.body;
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Check if user already rated
        const ratingIndex = recipe.ratings.findIndex(
            r => r.user.toString() === req.userId
        );

        if (ratingIndex !== -1) {
            // Update existing rating
            recipe.ratings[ratingIndex].rating = rating;
        } else {
            // Add new rating
            recipe.ratings.push({ user: req.userId, rating });
        }

        await recipe.save();
        
        res.json({ 
            averageRating: recipe.averageRating,
            ratings: recipe.ratings.length 
        });
    } catch (error) {
        console.error('Error rating recipe:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/recipes/:id/comments
// @desc    Add comment to recipe
// @access  Private
router.post('/:id/comments', auth, async (req, res) => {
    try {
        const { text } = req.body;
        
        if (!text || text.trim() === '') {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        // Create comment
        const comment = new Comment({
            recipe: req.params.id,
            user: req.userId,
            text: text.trim()
        });

        await comment.save();
        await comment.populate('user', 'name avatar');

        // Add comment to recipe's comments array
        await Recipe.findByIdAndUpdate(req.params.id, {
            $push: { comments: comment._id }
        });

        res.status(201).json(comment);
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/recipes/:id/comments
// @desc    Get comments for recipe
// @access  Public
router.get('/:id/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ recipe: req.params.id })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/comments/:commentId
// @desc    Delete a comment
// @access  Private
router.delete('/comments/:commentId', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user owns the comment
        if (comment.user.toString() !== req.userId) {
            return res.status(403).json({ message: 'Not authorized to delete this comment' });
        }

        // Remove comment from recipe's comments array
        await Recipe.findByIdAndUpdate(comment.recipe, {
            $pull: { comments: comment._id }
        });

        // Delete the comment
        await comment.deleteOne();

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/recipes/user/:userId
// @desc    Get recipes by user
// @access  Public
router.get('/user/:userId', async (req, res) => {
    try {
        const recipes = await Recipe.find({ createdBy: req.params.userId })
            .populate('createdBy', 'name avatar')
            .sort({ createdAt: -1 });

        res.json(recipes);
    } catch (error) {
        console.error('Error fetching user recipes:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;