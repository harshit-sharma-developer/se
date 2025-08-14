const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type ArchivedPost {
    id: ID!
    user: User!
    post: Post!
    archivedAt: String!
    createdAt: String!
    updatedAt: String!
  }

  type ArchiveResponse {
    success: Boolean!
    message: String!
    archivedPost: ArchivedPost
  }

  type UnarchiveResponse {
    success: Boolean!
    message: String!
  }

  extend type Query {
    getArchivedPosts: [ArchivedPost!]!
    checkIfPostArchived(postId: ID!): Boolean!
  }

  extend type Mutation {
    archivePost(postId: ID!): ArchiveResponse!
    unarchivePost(postId: ID!): UnarchiveResponse!
  }
`;

module.exports = typeDefs;