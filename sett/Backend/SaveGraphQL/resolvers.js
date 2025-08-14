const SavedPost = require('../Models/SavedPost');
const SavedVideo = require('../Models/SavedVideo');
const Post = require('../Models/Post');
const Video = require('../Models/Video');
const User = require('../Models/user');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const resolvers = {
  Query: {
    // Get all saved posts for current user
    getSavedPosts: async (_, __, { req, user }) => {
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

        console.log('🔍 Getting saved posts for user:', userId);

        const savedPosts = await SavedPost.find({ user: userId })
          .populate({
            path: 'post',
            populate: {
              path: 'createdBy',
              model: 'User'
            }
          })
          .populate('user')
          .sort({ savedAt: -1 });

        console.log('✅ Found saved posts:', savedPosts.length);
        return savedPosts;
      } catch (error) {
        console.error('❌ Error getting saved posts:', error);
        throw new Error('Failed to get saved posts: ' + error.message);
      }
    },

    // Get all saved videos for current user
    getSavedVideos: async (_, __, { req, user }) => {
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

        console.log('🔍 Getting saved videos for user:', userId);

        const savedVideos = await SavedVideo.find({ user: userId })
          .populate({
            path: 'video',
            populate: {
              path: 'createdBy',
              model: 'User'
            }
          })
          .populate('user')
          .sort({ savedAt: -1 });

        console.log('✅ Found saved videos:', savedVideos.length);
        return savedVideos;
      } catch (error) {
        console.error('❌ Error getting saved videos:', error);
        throw new Error('Failed to get saved videos: ' + error.message);
      }
    },

    // Check if post is saved
    checkIfPostSaved: async (_, { postId }, { req, user }) => {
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

        const savedPost = await SavedPost.findOne({ user: userId, post: postId });
        return !!savedPost;
      } catch (error) {
        console.error('❌ Error checking if post saved:', error);
        return false;
      }
    },

    // Check if video is saved
    checkIfVideoSaved: async (_, { videoId }, { req, user }) => {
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

        const savedVideo = await SavedVideo.findOne({ user: userId, video: videoId });
        return !!savedVideo;
      } catch (error) {
        console.error('❌ Error checking if video saved:', error);
        return false;
      }
    }
  },

  Mutation: {
    // Save a post
    savePost: async (_, { postId }, { req, user }) => {
      let userId;
      try {
        // Use user from context if available, otherwise try token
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

        console.log('💾 Saving post:', { postId, userId });

        // Find post in database
        let post = await Post.findById(postId);
        if (!post) {
          throw new Error('Post not found');
        }

        // Check if already saved
        const existingSave = await SavedPost.findOne({ user: userId, post: postId });
        if (existingSave) {
          return {
            success: false,
            message: 'Post already saved',
            savedPost: existingSave
          };
        }

        // Create new saved post
        const savedPost = new SavedPost({
          user: userId,
          post: postId,
          postType: 'Post'
        });

        await savedPost.save();

        // Populate the saved post
        const populatedSavedPost = await SavedPost.findById(savedPost._id)
          .populate({
            path: 'post',
            populate: {
              path: 'createdBy',
              model: 'User'
            }
          })
          .populate('user');

        console.log('✅ Post saved successfully:', savedPost._id);

        return {
          success: true,
          message: 'Post saved successfully',
          savedPost: populatedSavedPost
        };
      } catch (error) {
        console.error('❌ Error saving post:', {
          error: error.message,
          stack: error.stack,
          postId,
          userId
        });
        return {
          success: false,
          message: 'Failed to save post: ' + error.message,
          savedPost: null
        };
      }
    },

    // Unsave a post
    unsavePost: async (_, { postId }, { req, user }) => {
      let userId;
      try {
        // Use user from context if available, otherwise try token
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

        console.log('🗑️ Unsaving post:', { postId, userId });

        const result = await SavedPost.findOneAndDelete({ user: userId, post: postId });
        
        if (!result) {
          return {
            success: false,
            message: 'Post was not saved'
          };
        }

        console.log('✅ Post unsaved successfully');

        return {
          success: true,
          message: 'Post unsaved successfully'
        };
      } catch (error) {
        console.error('❌ Error unsaving post:', error);
        return {
          success: false,
          message: 'Failed to unsave post: ' + error.message
        };
      }
    },

    // Save a video (saves in both SavedVideo and SavedPost for cross-platform access)
    saveVideo: async (_, { videoId }, { req, user }) => {
      let userId;
      try {
        // Use user from context if available, otherwise try token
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

        console.log('💾 Saving video:', { videoId, userId });

        // Validate inputs
        if (!videoId || !userId) {
          throw new Error('Missing required parameters');
        }

        // Check if video exists with timeout
        const video = await Promise.race([
          Video.findById(videoId),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database query timeout')), 10000)
          )
        ]);
        
        if (!video) {
          throw new Error('Video not found');
        }

        // Check if already saved in SavedVideo with timeout
        const existingVideoSave = await Promise.race([
          SavedVideo.findOne({ user: userId, video: videoId }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database query timeout')), 10000)
          )
        ]);
        
        // Check if already saved in SavedPost with timeout
        const existingPostSave = await Promise.race([
          SavedPost.findOne({ user: userId, post: videoId }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database query timeout')), 10000)
          )
        ]);

        if (existingVideoSave && existingPostSave) {
          return {
            success: false,
            message: 'Video already saved',
            savedVideo: existingVideoSave
          };
        }

        let savedVideo = existingVideoSave;
        let savedPost = existingPostSave;

        // Create new saved video if not exists
        if (!savedVideo) {
          savedVideo = new SavedVideo({
            user: userId,
            video: videoId
          });

          await Promise.race([
            savedVideo.save(),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Database save timeout')), 15000)
            )
          ]);
        }

        // Create new saved post if not exists (for cross-platform access)
        if (!savedPost) {
          savedPost = new SavedPost({
            user: userId,
            post: videoId,
            postType: 'Video'
          });

          await Promise.race([
            savedPost.save(),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Database save timeout')), 15000)
            )
          ]);
        }

        // Populate the saved video with timeout
        const populatedSavedVideo = await Promise.race([
          SavedVideo.findById(savedVideo._id)
            .populate({
              path: 'video',
              populate: {
                path: 'createdBy',
                model: 'User'
              }
            })
            .populate('user'),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database populate timeout')), 10000)
          )
        ]);

        console.log('✅ Video saved successfully in both collections:', savedVideo._id);

        return {
          success: true,
          message: 'Video saved successfully in both photos and reels',
          savedVideo: populatedSavedVideo
        };
      } catch (error) {
        console.error('❌ Error saving video:', error);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to save video';
        if (error.message.includes('timeout')) {
          errorMessage = 'Database connection timeout. Please try again.';
        } else if (error.message.includes('Authentication')) {
          errorMessage = 'Please login to save videos';
        } else if (error.message.includes('connection')) {
          errorMessage = 'Database connection error. Please try again.';
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        return {
          success: false,
          message: errorMessage,
          savedVideo: null
        };
      }
    },

    // Unsave a video (removes from both SavedVideo and SavedPost collections)
    unsaveVideo: async (_, { videoId }, { req, user }) => {
      let userId;
      try {
        // Use user from context if available, otherwise try token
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

        console.log('🗑️ Unsaving video:', { videoId, userId });

        // Validate inputs
        if (!videoId || !userId) {
          throw new Error('Missing required parameters');
        }

        // Remove from SavedVideo collection
        const videoResult = await Promise.race([
          SavedVideo.findOneAndDelete({ user: userId, video: videoId }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database delete timeout')), 10000)
          )
        ]);

        // Remove from SavedPost collection (for cross-platform access)
        const postResult = await Promise.race([
          SavedPost.findOneAndDelete({ user: userId, post: videoId }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database delete timeout')), 10000)
          )
        ]);
        
        if (!videoResult && !postResult) {
          return {
            success: false,
            message: 'Video was not saved'
          };
        }

        console.log('✅ Video unsaved successfully from both collections');

        return {
          success: true,
          message: 'Video unsaved successfully from both photos and reels'
        };
      } catch (error) {
        console.error('❌ Error unsaving video:', error);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to unsave video';
        if (error.message.includes('timeout')) {
          errorMessage = 'Database connection timeout. Please try again.';
        } else if (error.message.includes('Authentication')) {
          errorMessage = 'Please login to unsave videos';
        } else if (error.message.includes('connection')) {
          errorMessage = 'Database connection error. Please try again.';
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        return {
          success: false,
          message: errorMessage
        };
      }
    }
  }
};

module.exports = resolvers;