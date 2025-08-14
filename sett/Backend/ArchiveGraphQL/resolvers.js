const ArchivedPost = require('../Models/ArchivedPost');
const Post = require('../Models/Post');
const User = require('../Models/user');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const resolvers = {
  Query: {
    // Get all archived posts for current user
    getArchivedPosts: async (_, __, { req, user }) => {
      try {
        // Use user from context if available, otherwise try token
        let userId;
        if (user?.id) {
          userId = user.id;
        } else {
          const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.token;
          if (!token) {
            throw new Error('Authentication required');
          }
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
        }

        console.log('🔍 Getting archived posts for user:', userId);

        const archivedPosts = await ArchivedPost.find({ user: userId })
          .populate({
            path: 'post',
            populate: {
              path: 'createdBy',
              model: 'User'
            }
          })
          .populate('user')
          .sort({ archivedAt: -1 });

        console.log('✅ Found archived posts:', archivedPosts.length);
        return archivedPosts;
      } catch (error) {
        console.error('❌ Error getting archived posts:', error);
        throw new Error('Failed to get archived posts: ' + error.message);
      }
    },

    // Check if post is archived
    checkIfPostArchived: async (_, { postId }, { req, user }) => {
      try {
        // Use user from context if available, otherwise try token
        let userId;
        if (user?.id) {
          userId = user.id;
        } else {
          const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.token;
          if (!token) {
            return false;
          }
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
        }

        const archivedPost = await ArchivedPost.findOne({ user: userId, post: postId });
        return !!archivedPost;
      } catch (error) {
        console.error('❌ Error checking if post archived:', error);
        return false;
      }
    }
  },

  Mutation: {
    // Archive a post
    archivePost: async (_, { postId }, { req, user }) => {
      try {
        // Use user from context if available, otherwise try token
        let userId;
        if (user?.id) {
          userId = user.id;
        } else {
          const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.token;
          if (!token) {
            throw new Error('Authentication required');
          }
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
        }

        console.log('📦 Archiving post:', { postId, userId });

        // Check if postId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(postId)) {
          console.error('❌ Invalid ObjectId format:', postId);
          return {
            success: false,
            message: `Invalid post ID format. Expected MongoDB ObjectId, got: ${postId}`,
            archivedPost: null
          };
        }

        // Check if post exists
        const post = await Post.findById(postId);
        if (!post) {
          throw new Error('Post not found');
        }

        // Check if user owns the post
        if (post.createdBy.toString() !== userId.toString()) {
          throw new Error('You can only archive your own posts');
        }

        // Check if already archived
        const existingArchive = await ArchivedPost.findOne({ user: userId, post: postId });
        if (existingArchive) {
          return {
            success: false,
            message: 'Post already archived',
            archivedPost: existingArchive
          };
        }

        // Create new archived post
        const archivedPost = new ArchivedPost({
          user: userId,
          post: postId
        });

        await archivedPost.save();

        // Populate the archived post
        const populatedArchivedPost = await ArchivedPost.findById(archivedPost._id)
          .populate({
            path: 'post',
            populate: {
              path: 'createdBy',
              model: 'User'
            }
          })
          .populate('user');

        console.log('✅ Post archived successfully:', archivedPost._id);

        return {
          success: true,
          message: 'Post archived successfully',
          archivedPost: populatedArchivedPost
        };
      } catch (error) {
        console.error('❌ Error archiving post:', error);
        return {
          success: false,
          message: 'Failed to archive post: ' + error.message,
          archivedPost: null
        };
      }
    },

    // Unarchive a post
    unarchivePost: async (_, { postId }, { req, user }) => {
      try {
        // Use user from context if available, otherwise try token
        let userId;
        if (user?.id) {
          userId = user.id;
        } else {
          const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.token;
          if (!token) {
            throw new Error('Authentication required');
          }
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
        }

        console.log('📤 Unarchiving post:', { postId, userId });

        const result = await ArchivedPost.findOneAndDelete({ user: userId, post: postId });
        
        if (!result) {
          return {
            success: false,
            message: 'Post was not archived'
          };
        }

        console.log('✅ Post unarchived successfully');

        return {
          success: true,
          message: 'Post unarchived successfully'
        };
      } catch (error) {
        console.error('❌ Error unarchiving post:', error);
        return {
          success: false,
          message: 'Failed to unarchive post: ' + error.message
        };
      }
    }
  }
};

module.exports = resolvers;