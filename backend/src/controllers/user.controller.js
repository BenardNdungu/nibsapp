const { pool } = require('../config/db');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { bio, interests, skills, learning_style, study_preferences } = req.body;

        await pool.query(
            'UPDATE profiles SET bio = ?, interests = ?, skills = ?, learning_style = ?, study_preferences = ? WHERE user_id = ?',
            [
                bio,
                JSON.stringify(interests || []),
                JSON.stringify(skills || []),
                learning_style,
                JSON.stringify(study_preferences || {}),
                userId
            ]
        );

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
    try {
        const targetUserId = req.params.id;

        const [users] = await pool.query(
            `SELECT u.id, u.email, u.student_id, u.first_name, u.last_name, 
                    u.department, u.year_of_study, u.credits_balance, u.created_at,
                    p.bio, p.profile_picture, p.interests, p.skills, p.learning_style
             FROM users u
             LEFT JOIN profiles p ON u.id = p.user_id
             WHERE u.id = ? AND u.is_active = true`,
            [targetUserId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: users[0]
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res, next) => {
    try {
        const { query, department, year } = req.query;

        let searchQuery = `
            SELECT u.id, u.student_id, u.first_name, u.last_name, 
                   u.department, u.year_of_study,
                   p.profile_picture, p.bio
            FROM users u
            LEFT JOIN profiles p ON u.id = p.user_id
            WHERE u.is_active = true AND u.id != ?
        `;

        const params = [req.user.id];

        if (query) {
            searchQuery += ' AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.student_id LIKE ?)';
            params.push(`%${query}%`, `%${query}%`, `%${query}%`);
        }

        if (department) {
            searchQuery += ' AND u.department = ?';
            params.push(department);
        }

        if (year) {
            searchQuery += ' AND u.year_of_study = ?';
            params.push(year);
        }

        searchQuery += ' LIMIT 20';

        const [users] = await pool.query(searchQuery, params);

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get leaderboard
// @route   GET /api/users/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
    try {
        const [users] = await pool.query(
            `SELECT u.id, u.first_name, u.last_name, u.student_id, 
                    u.credits_balance, u.department, u.year_of_study,
                    p.profile_picture
             FROM users u
             LEFT JOIN profiles p ON u.id = p.user_id
             WHERE u.is_active = true
             ORDER BY u.credits_balance DESC
             LIMIT 50`
        );

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's notifications
// @route   GET /api/users/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [notifications] = await pool.query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [userId]
        );

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res, next) => {
    try {
        const notificationId = req.params.id;
        const userId = req.user.id;

        await pool.query(
            'UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?',
            [notificationId, userId]
const markNotificationRead = async (req, res, next) => {
            try {
                const { id } = req.params;
                const userId = req.user.id;

                await pool.query(
                    'UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?',
                    [id, userId]
                );

                res.status(200).json({
                    success: true,
                    message: 'Notification marked as read'
                });
            } catch (error) {
                next(error);
            }
        };

        // @desc    Get user dashboard stats
        // @route   GET /api/users/stats
        // @access  Private
        const getStats = async (req, res, next) => {
            try {
                const userId = req.user.id;

                // Get posts count
                const [postsResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM posts WHERE user_id = ?',
                    [userId]
                );

                // Get comments count
                const [commentsResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM comments WHERE user_id = ?',
                    [userId]
                );

                // Get clubs count
                const [clubsResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM club_members WHERE user_id = ?',
                    [userId]
                );

                // Get materials count (if materials table exists)
                const [materialsResult] = await pool.query(
                    'SELECT COUNT(*) as count FROM materials WHERE uploaded_by = ?',
                    [userId]
                ).catch(() => [[{ count: 0 }]]);

                // Get user data
                const [userData] = await pool.query(
                    'SELECT id, first_name, last_name, email, student_id, credits_balance, department, year_of_study FROM users WHERE id = ?',
                    [userId]
                );

                res.status(200).json({
                    success: true,
                    data: {
                        user: userData[0],
                        stats: {
                            posts: postsResult[0].count,
                            comments: commentsResult[0].count,
                            clubs: clubsResult[0].count,
                            materials: materialsResult[0].count
                        }
                    }
                });
            } catch (error) {
                next(error);
            }
        };

        // @desc    Get trending topics/tags
        // @route   GET /api/users/trending
        // @access  Private
        const getTrending = async (req, res, next) => {
            try {
                // Extract tags from posts and count them
                const [posts] = await pool.query(
                    'SELECT tags FROM posts WHERE created_at > DATE_SUB(NOW(), INTERVAL 7 DAY) AND tags IS NOT NULL AND tags != "[]"'
                );

                const tagCounts = {};
                posts.forEach(post => {
                    if (post.tags) {
                        try {
                            const tags = JSON.parse(post.tags);
                            tags.forEach(tag => {
                                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                            });
                        } catch (e) {
                            // Ignore parse errors
                        }
                    }
                });

                // Sort by count and get top 10
                const trending = Object.entries(tagCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([tag, count]) => ({
                        tag: tag.startsWith('#') ? tag : `#${tag}`,
                        count: count
                    }));

                res.status(200).json({
                    success: true,
                    data: trending
                });
            } catch (error) {
                next(error);
            }
        };

        module.exports = {
            updateProfile,
            getUserById,
            searchUsers,
            getLeaderboard,
            getNotifications,
            markNotificationRead,
            getStats,
            getTrending
        };