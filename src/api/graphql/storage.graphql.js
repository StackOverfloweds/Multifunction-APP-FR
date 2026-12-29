import { gql } from '@apollo/client/core'

/**
 * Semua operasi GraphQL untuk modul Storage Management (file + folder).
 *
 * Sama seperti auth.graphql.js: dipusatkan di satu file supaya field yang
 * diminta ke backend konsisten di semua komponen yang memakainya, dan kalau
 * schema backend (graphql/schema.graphql) berubah, cukup diupdate di sini saja.
 *
 * Referensi kontrak backend:
 * - graphql/schema.graphql (type Query / type Mutation bagian Storage)
 * - app/GraphQL/Queries/StorageQuery.php, FolderQuery.php
 * - app/GraphQL/Mutations/StorageMutator.php, FolderMutator.php
 */

export const FILE_FIELDS = gql`
  fragment FileFields on FileStorage {
    id
    originalName
    mimeType
    fileSize
    storageNode
    createdAt
    owner {
      id
      username
    }
    folder {
      id
      name
    }
  }
`

export const FILES_QUERY = gql`
  ${FILE_FIELDS}
  query Files($folderId: ID, $search: String, $page: Int, $first: Int) {
    files(folderId: $folderId, search: $search, page: $page, first: $first) {
      data {
        ...FileFields
      }
      total
      currentPage
      lastPage
    }
  }
`

export const FOLDER_TREE_QUERY = gql`
  query FolderTree {
    folderTree {
      id
      parentId
      name
    }
  }
`

export const CREATE_FOLDER_MUTATION = gql`
  mutation CreateFolder($name: String!, $parentId: ID) {
    createFolder(name: $name, parentId: $parentId) {
      id
      name
      parent {
        id
      }
    }
  }
`

export const RENAME_FOLDER_MUTATION = gql`
  mutation RenameFolder($id: ID!, $name: String!) {
    renameFolder(id: $id, name: $name) {
      id
      name
    }
  }
`

export const MOVE_FOLDER_MUTATION = gql`
  mutation MoveFolder($id: ID!, $parentId: ID) {
    moveFolder(id: $id, parentId: $parentId) {
      id
      name
    }
  }
`

export const DELETE_FOLDER_MUTATION = gql`
  mutation DeleteFolder($id: ID!) {
    deleteFolder(id: $id)
  }
`

export const RESOLVE_FOLDER_PATH_MUTATION = gql`
  mutation ResolveFolderPath($path: String!, $parentId: ID) {
    resolveFolderPath(path: $path, parentId: $parentId)
  }
`

export const UPLOAD_CHUNK_MUTATION = gql`
  mutation UploadChunk(
    $file: Upload!
    $uploadId: String!
    $chunkIndex: Int!
    $totalChunks: Int!
    $filename: String!
    $folderId: ID
  ) {
    uploadChunk(
      file: $file
      uploadId: $uploadId
      chunkIndex: $chunkIndex
      totalChunks: $totalChunks
      filename: $filename
      folderId: $folderId
    ) {
      status
      message
      progress
      received
      total
      missingChunks
    }
  }
`

export const MOVE_FILE_MUTATION = gql`
  mutation MoveFile($id: ID!, $folderId: ID) {
    moveFile(id: $id, folderId: $folderId) {
      id
      folder {
        id
      }
    }
  }
`

export const DELETE_FILE_MUTATION = gql`
  mutation DeleteFile($id: ID!) {
    deleteFile(id: $id)
  }
`
