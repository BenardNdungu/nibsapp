const express = require('express');
const {
    getPosts,
    createPost,
    toggleLike,
    addComment,
    getComments
} = require('../controllers/post.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.route('/')
    .get(protect, getPosts)
    .post(protect, createPost);

router.post('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, addComment);
router.get('/:id/comments', protect, getComments);

module.exports = router;