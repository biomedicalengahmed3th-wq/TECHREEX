import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { blink } from '@/blink/client'

// Types
export type UserRole = 'engineer' | 'hospital' | 'admin'
export type UserStatus = 'pending' | 'active' | 'suspended'
export type DocumentType = 'certificate' | 'registration' | 'license' | 'insurance' | 'other'
export type DocumentStatus = 'pending' | 'approved' | 'rejected'
export type MaintenanceStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
export type MaintenanceUrgency = 'low' | 'medium' | 'high' | 'critical'

interface Profile {
  userId: string
  role: UserRole
  status: UserStatus
  displayName: string | null
  bio: string | null
  specialty: string | null
  hospitalName: string | null
  location: string | null
  createdAt: string
}

interface Document {
  id: string
  userId: string
  type: DocumentType
  fileUrl: string
  status: DocumentStatus
  createdAt: string
}

interface MaintenanceRequest {
  id: string
  hospitalId: string
  engineerId: string | null
  equipmentName: string
  description: string | null
  urgency: MaintenanceUrgency
  status: MaintenanceStatus
  createdAt: string
}

// Query Keys
export const adminQueryKeys = {
  allUsers: ['admin', 'users'],
  allDocuments: ['admin', 'documents'],
  pendingDocuments: ['admin', 'documents', 'pending'],
  allMaintenanceRequests: ['admin', 'maintenance'],
  dashboardStats: ['admin', 'stats'],
}

// Fetch all users/profiles
export function useAdminUsers() {
  return useQuery({
    queryKey: adminQueryKeys.allUsers,
    queryFn: async () => {
      const profiles = await blink.db.table<Profile>('profiles').list({
        orderBy: { createdAt: 'desc' },
      })
      return profiles
    },
  })
}

// Fetch all pending documents across all users
export function useAdminPendingDocuments() {
  return useQuery({
    queryKey: adminQueryKeys.pendingDocuments,
    queryFn: async () => {
      const documents = await blink.db.table<Document>('documents').list({
        where: { status: 'pending' },
        orderBy: { createdAt: 'desc' },
      })
      return documents
    },
  })
}

// Fetch all documents
export function useAdminAllDocuments() {
  return useQuery({
    queryKey: adminQueryKeys.allDocuments,
    queryFn: async () => {
      const documents = await blink.db.table<Document>('documents').list({
        orderBy: { createdAt: 'desc' },
      })
      return documents
    },
  })
}

// Fetch all maintenance requests
export function useAdminMaintenanceRequests() {
  return useQuery({
    queryKey: adminQueryKeys.allMaintenanceRequests,
    queryFn: async () => {
      const requests = await blink.db.table<MaintenanceRequest>('maintenance_requests').list({
        orderBy: { createdAt: 'desc' },
      })
      return requests
    },
  })
}

// Dashboard stats
export function useAdminDashboardStats() {
  const { data: users } = useAdminUsers()
  const { data: pendingDocs } = useAdminPendingDocuments()
  const { data: maintenanceRequests } = useAdminMaintenanceRequests()

  const totalUsers = users?.length || 0
  const pendingVerifications = pendingDocs?.length || 0
  const openRequests = maintenanceRequests?.filter(
    (r) => r.status !== 'completed' && r.status !== 'cancelled'
  ).length || 0
  const criticalRequests = maintenanceRequests?.filter(
    (r) => r.urgency === 'critical' && r.status !== 'completed'
  ).length || 0
  const activeUsers = users?.filter((u) => u.status === 'active').length || 0
  const suspendedUsers = users?.filter((u) => u.status === 'suspended').length || 0

  return {
    totalUsers,
    pendingVerifications,
    openRequests,
    criticalRequests,
    activeUsers,
    suspendedUsers,
    engineersCount: users?.filter((u) => u.role === 'engineer').length || 0,
    hospitalsCount: users?.filter((u) => u.role === 'hospital').length || 0,
  }
}

// Update user status mutation
export function useUpdateUserStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: UserStatus }) => {
      const profile = await blink.db.table<Profile>('profiles').update(userId, { status })
      return profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.allUsers })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboardStats })
    },
  })
}

// Update document status mutation (approve/reject)
export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ documentId, status }: { documentId: string; status: DocumentStatus }) => {
      const document = await blink.db.table<Document>('documents').update(documentId, { status })
      return document
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.allDocuments })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.pendingDocuments })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboardStats })
    },
  })
}

// Update maintenance request status
export function useUpdateMaintenanceStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: MaintenanceStatus }) => {
      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').update(requestId, { status })
      return request
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.allMaintenanceRequests })
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboardStats })
    },
  })
}

// Get user profile by ID (for display purposes)
export function useAdminUserProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: async () => {
      if (!userId) return null
      const profile = await blink.db.table<Profile>('profiles').get(userId)
      return profile
    },
    enabled: !!userId,
  })
}
