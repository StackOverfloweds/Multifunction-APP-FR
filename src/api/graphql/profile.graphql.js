import { gql } from '@apollo/client/core'
import { AUTH_PAYLOAD_FIELDS } from './auth.graphql'

export const UPDATE_PROFILE_MUTATION = gql`
  mutation UpdateProfile($username: String!, $email: String) {
    updateProfile(username: $username, email: $email) {
      id
      username
      email
      role
      canTrade
    }
  }
`

export const UPDATE_PASSWORD_MUTATION = gql`
  ${AUTH_PAYLOAD_FIELDS}
  mutation UpdatePassword($currentPassword: String!, $password: String!, $passwordConfirmation: String!) {
    updatePassword(
      currentPassword: $currentPassword
      password: $password
      passwordConfirmation: $passwordConfirmation
    ) {
      ...AuthPayloadFields
    }
  }
`

export const DELETE_ACCOUNT_MUTATION = gql`
  mutation DeleteAccount($password: String!) {
    deleteAccount(password: $password)
  }
`
