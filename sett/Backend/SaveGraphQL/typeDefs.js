const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type SavedPost {
    id: ID!
    user: User!
    post: Post!
    savedAt: String!
  }

  type SavedVideo {
    id: ID!
    user: User!
    video: Video!
    savedAt: String!
  }

  type SaveResponse {
    success: Boolean!
    message: String!
    savedPost: SavedPost
    savedVideo: SavedVideo
  }

  extend type Query {
    getSavedPosts: [SavedPost!]!
    getSavedVideos: [SavedVideo!]!
    checkIfPostSaved(postId: ID!): Boolean!
    checkIfVideoSaved(videoId: ID!): Boolean!
  }

  extend type Mutation {
    savePost(postId: ID!): SaveResponse!
    unsavePost(postId: ID!): SaveResponse!
    saveVideo(videoId: ID!): SaveResponse!
    unsaveVideo(videoId: ID!): SaveResponse!
  }
`;

module.exports = typeDefs;