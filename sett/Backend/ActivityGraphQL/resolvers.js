const Activity = require('../Models/Activity');
const User = require('../Models/User');
const Post = require('../Models/Post');
const Video = require('../Models/Video');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { GraphQLJSON } = require('graphql-type-json');

// Helper function to get user ID from context
const getUserId = (context) => {
  if (!context?.user?.id) {
    throw new Error('Authentication required');
  }
  return context.user.id;
};

const activityResolvers = {
  JSON: GraphQLJSON,

  Query: {
    getUserActivities: async (_, { limit = 50, offset = 0 }, context) => {
      try {
        const userId = getUserId(context);
        
        const activities = await Activity.find({ 
          user: userId, 
          isVisible: true 
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(offset);

        return activities;
      } catch (error) {
        console.error('❌ getUserActivities error:', error);
        throw new Error('Failed to fetch user activities');
      }
    },

    getActivityStats: async (_, args, context) => {
      try {
        const userId = getUserId(context);

        // Get activity counts by type
        const stats = await Activity.aggregate([
          { $match: { user: new mongoose.Types.ObjectId(userId), isVisible: true } },
          {
            $group: {
              _id: '$activityType',
              count: { $sum: 1 }
            }
          }
        ]);

        // Convert to object for easier access
        const statsObj = {};
        stats.forEach(stat => {
          statsObj[stat._id] = stat.count;
        });

        return {
          totalActivities: stats.reduce((sum, stat) => sum + stat.count, 0),
          videosUploaded: statsObj.video_uploaded || 0,
          storiesPosted: statsObj.story_posted || 0,
          postsCreated: statsObj.post_created || 0,
          usersFollowed: statsObj.user_followed || 0,
          profileChanges: statsObj.profile_picture_changed || 0
        };
      } catch (error) {
        console.error('❌ getActivityStats error:', error);
        throw new Error('Failed to fetch activity stats');
      }
    }
  },

  Mutation: {
    logActivity: async (_, { activityType, description, metadata }, context) => {
      try {
        const userId = getUserId(context);

        const activity = await Activity.createActivity(
          userId,
          activityType,
          description,
          metadata || {}
        );

        return activity;
      } catch (error) {
        console.error('❌ logActivity error:', error);
        throw new Error('Failed to log activity');
      }
    },

    hideActivity: async (_, { activityId }, context) => {
      try {
        const userId = getUserId(context);

        const activity = await Activity.findOneAndUpdate(
          { _id: activityId, user: userId },
          { isVisible: false },
          { new: true }
        );

        if (!activity) {
          throw new Error('Activity not found or unauthorized');
        }

        return activity;
      } catch (error) {
        console.error('❌ hideActivity error:', error);
        throw new Error('Failed to hide activity');
      }
    },

    clearAllActivities: async (_, args, context) => {
      try {
        const userId = getUserId(context);

        await Activity.updateMany(
          { user: userId },
          { isVisible: false }
        );

        return 'All activities cleared successfully';
      } catch (error) {
        console.error('❌ clearAllActivities error:', error);
        throw new Error('Failed to clear activities');
      }
    }
  }
};

module.exports = activityResolvers;