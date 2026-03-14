import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { blink } from '@/blink/client'

// Document types
export type DocumentType = 'certificate' | 'registration' | 'license' | 'insurance' | 'other'
export type DocumentStatus = 'pending' | 'approved' | 'rejected'

interface Document {
  id: string
  userId: string
  type: DocumentType
  fileUrl: string
  status: DocumentStatus
  createdAt: string
}

interface UploadDocumentVariables {
  userId: string
  file: File
  type: DocumentType
}

interface UseDocumentsReturn {
  documents: Document[] | undefined
  isLoading: boolean
  error: Error | null
  uploadDocument: (variables: UploadDocumentVariables) => Promise<Document>
  isUploading: boolean
  deleteDocument: (documentId: string) => Promise<void>
  isDeleting: boolean
}

// Fetch documents for a user
export function useDocuments(userId: string | undefined): UseDocumentsReturn {
  const queryClient = useQueryClient()

  // Query to fetch documents
  const { data, isLoading, error } = useQuery({
    queryKey: ['documents', userId],
    queryFn: async () => {
      if (!userId) return []
      const documents = await blink.db.table<Document>('documents').list({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      })
      return documents
    },
    enabled: !!userId,
  })

  // Upload document mutation
  const uploadMutation = useMutation({
    mutationFn: async ({ userId, file, type }: UploadDocumentVariables) => {
      // Generate unique path for the file
      const timestamp = Date.now()
      const extension = file.name.split('.').pop() || 'pdf'
      const filePath = `documents/${userId}/${timestamp}.${extension}`

      // Upload file to storage
      const { publicUrl } = await blink.storage.upload(file, filePath)

      // Create document record in database
      const document = await blink.db.table<Document>('documents').create({
        userId,
        type,
        fileUrl: publicUrl,
        status: 'pending',
      })

      return document
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', userId] })
    },
  })

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      // Get the document to find the file URL
      const document = await blink.db.table<Document>('documents').get(documentId)
      if (!document) {
        throw new Error('Document not found')
      }

      // Extract path from URL for deletion
      // URL format: https://storage.googleapis.com/{project}/documents/{userId}/{timestamp}.{ext}
      try {
        const urlParts = document.fileUrl.split('/')
        const filePath = urlParts.slice(-2).join('/') // Get last two parts (userId/filename)
        await blink.storage.remove(filePath)
      } catch (storageError) {
        // Continue even if storage deletion fails (file might not exist)
        console.warn('Could not delete file from storage:', storageError)
      }

      // Delete document record from database
      await blink.db.table<Document>('documents').delete(documentId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', userId] })
    },
  })

  return {
    documents: data,
    isLoading,
    error: error as Error | null,
    uploadDocument: async (variables: UploadDocumentVariables) => {
      return uploadMutation.mutateAsync(variables)
    },
    isUploading: uploadMutation.isPending,
    deleteDocument: async (documentId: string) => {
      await deleteMutation.mutateAsync(documentId)
    },
    isDeleting: deleteMutation.isPending,
  }
}

// Get a single document by ID
export function useDocument(documentId: string | undefined) {
  return useQuery({
    queryKey: ['document', documentId],
    queryFn: async () => {
      if (!documentId) return null
      const document = await blink.db.table<Document>('documents').get(documentId)
      return document
    },
    enabled: !!documentId,
  })
}

// Update document status (e.g., approve/reject)
export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ documentId, status }: { documentId: string; status: DocumentStatus }) => {
      const document = await blink.db.table<Document>('documents').update(documentId, { status })
      return document
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] })
      queryClient.invalidateQueries({ queryKey: ['document'] })
    },
  })
}
