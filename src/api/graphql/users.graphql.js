import { gql } from '@apollo/client/core'

const MANAGED_USER_FIELDS = gql`
  fragment ManagedUserFields on ManagedUser {
    id
    username
    email
    role
    disabled
    filesCount
    manageable
    createdAt
  }
`

export const USERS_QUERY = gql`
  ${MANAGED_USER_FIELDS}
  query Users($search: String, $role: UserRole, $page: Int, $first: Int) {
    users(search: $search, role: $role, page: $page, first: $first) {
      total
      currentPage
      lastPage
      data {
        ...ManagedUserFields
      }
    }
  }
`

export const CREATE_USER_MUTATION = gql`
  ${MANAGED_USER_FIELDS}
  mutation CreateUser($username: String!, $email: String, $role: UserRole!, $password: String!) {
    createUser(username: $username, email: $email, role: $role, password: $password) {
      ...ManagedUserFields
    }
  }
`

export const UPDATE_USER_MUTATION = gql`
  ${MANAGED_USER_FIELDS}
  mutation UpdateUser($id: ID!, $username: String!, $email: String, $role: UserRole!) {
    updateUser(id: $id, username: $username, email: $email, role: $role) {
      ...ManagedUserFields
    }
  }
`

export const RESET_USER_PASSWORD_MUTATION = gql`
  mutation ResetUserPassword($id: ID!, $password: String!) {
    resetUserPassword(id: $id, password: $password) {
      id
    }
  }
`

export const SET_USER_ACTIVE_MUTATION = gql`
  mutation SetUserActive($id: ID!, $active: Boolean!) {
    setUserActive(id: $id, active: $active) {
      id
      disabled
    }
  }
`

export const DELETE_USER_MUTATION = gql`
  mutation DeleteUser($id: ID!, $password: String!) {
    deleteUser(id: $id, password: $password)
  }
`
