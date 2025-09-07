import { gql } from "graphql-tag";

export const typeDefs = gql`
  type Task {
    id: ID!
    title: String!
    description: String
    completed: Boolean!
    deleted: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  input CreateTaskInput {
    title: String!
    description: String
  }

  input UpdateTaskInput {
    id: ID!
    title: String
    description: String
    completed: Boolean
  }

  type Query {
    helloQuery: String
    getAllTasks: [Task!]!
    getFinishedTasksLists: [Task!]!
  }

  type Mutation {
    sayHello(name: String!): String
    addTask(input: CreateTaskInput!): Task!
    updateTask(input: UpdateTaskInput!): Task!
  }
`;
