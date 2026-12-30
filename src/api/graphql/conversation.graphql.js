import { gql } from '@apollo/client/core'

export const CONVERSATIONS_QUERY = gql`
  query Conversations {
    conversations {
      id
      title
      updatedAt
    }
  }
`

export const CONVERSATION_QUERY = gql`
  query Conversation($id: ID!) {
    conversation(id: $id) {
      id
      title
      messages {
        id
        role
        content
      }
    }
  }
`

export const START_CONVERSATION_MUTATION = gql`
  mutation StartConversation {
    startConversation {
      id
      title
    }
  }
`

export const DELETE_CONVERSATION_MUTATION = gql`
  mutation DeleteConversation($id: ID!) {
    deleteConversation(id: $id)
  }
`
