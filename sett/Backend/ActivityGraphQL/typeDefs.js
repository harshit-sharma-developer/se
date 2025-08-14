const { gql } = require('apollo-server-express');

const activityTypeDefs = gql`
  scalar JSON

  type Activity {
    id: ID!
    user: ID!
    activityType: String!
    description: String!
    metadata: JSON
    createdAt: String!
    isVisible: Boolean!
  }

  type ActivityStats {
    totalActivities: Int!
    videosUploaded: Int!
    storiesPosted: Int!
    postsCreated: Int!
    usersFollowed: Int!
    profileChanges: Int!
  }

  extend type Query {
    getUserActivities(limit: Int, offset: Int): [Activity!]!
    getActivityStats: ActivityStats!
  }

  extend type Mutation {
    logActivity(activityType: String!, description: String!, metadata: JSON): Activity!
    hideActivity(activityId: ID!): Activity!
    clearAllActivities: String!
  }
`;

module.exports = activityTypeDefs;