import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { blink } from '@/blink/client'

// Types
export type MaintenanceUrgency = 'low' | 'medium' | 'high' | 'critical'
export type MaintenanceStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'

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

// Hospital creates a request
interface CreateMaintenanceRequestVariables {
  hospitalId: string
  equipmentName: string
  description?: string
  urgency?: MaintenanceUrgency
}

// Engineer accepts/updates a request
interface UpdateMaintenanceRequestVariables {
  requestId: string
  engineerId: string
  status?: MaintenanceStatus
  equipmentName?: string
  description?: string
  urgency?: MaintenanceUrgency
}

// Filter options
interface MaintenanceFilter {
  role: 'hospital' | 'engineer'
  userId: string // hospitalId for hospital, engineerId for engineer
}

interface UseMaintenanceReturn {
  requests: MaintenanceRequest[] | undefined
  isLoading: boolean
  error: Error | null
  createRequest: (variables: CreateMaintenanceRequestVariables) => Promise<MaintenanceRequest>
  isCreating: boolean
  acceptRequest: (requestId: string, engineerId: string) => Promise<void>
  updateRequestStatus: (requestId: string, status: MaintenanceStatus) => Promise<void>
  updateRequest: (variables: UpdateMaintenanceRequestVariables) => Promise<void>
  isUpdating: boolean
}

// Fetch maintenance requests based on role
export function useMaintenance(filter: MaintenanceFilter): UseMaintenanceReturn {
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['maintenance-requests', filter.role, filter.userId],
    queryFn: async () => {
      const { role, userId } = filter

      let requests: MaintenanceRequest[]

      if (role === 'hospital') {
        // Hospital sees their own requests
        requests = await blink.db.table<MaintenanceRequest>('maintenance_requests').list({
          where: { hospitalId: userId },
          orderBy: { createdAt: 'desc' },
        })
      } else {
        // Engineer sees available requests (pending, no engineer assigned) + their assigned ones
        const [availableRequests, assignedRequests] = await Promise.all([
          // Available: pending status, no engineer assigned
          blink.db.table<MaintenanceRequest>('maintenance_requests').list({
            where: {
              AND: [
                { status: 'pending' },
                { engineerId: null },
              ],
            },
            orderBy: { createdAt: 'desc' },
          }),
          // Assigned: engineer_id matches
          blink.db.table<MaintenanceRequest>('maintenance_requests').list({
            where: { engineerId: userId },
            orderBy: { createdAt: 'desc' },
          }),
        ])

        // Combine and deduplicate
        const requestMap = new Map<string, MaintenanceRequest>()
        availableRequests.forEach((req) => requestMap.set(req.id, req))
        assignedRequests.forEach((req) => requestMap.set(req.id, req))
        requests = Array.from(requestMap.values())
      }

      return requests
    },
    enabled: !!filter.userId && !!filter.role,
  })

  // Create maintenance request (Hospital)
  const createMutation = useMutation({
    mutationFn: async ({ hospitalId, equipmentName, description, urgency }: CreateMaintenanceRequestVariables) => {
      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').create({
        hospitalId,
        equipmentName,
        description: description || null,
        urgency: urgency || 'medium',
        status: 'pending',
      })
      return request
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
    },
  })

  // Accept maintenance request (Engineer)
  const acceptMutation = useMutation({
    mutationFn: async ({ requestId, engineerId }: { requestId: string; engineerId: string }) => {
      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').update(requestId, {
        engineerId,
        status: 'accepted',
      })
      return request
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
    },
  })

  // Update request status (general)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: MaintenanceStatus }) => {
      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').update(requestId, { status })
      return request
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
    },
  })

  // Update full request (Engineer)
  const updateMutation = useMutation({
    mutationFn: async ({ requestId, engineerId, status, equipmentName, description, urgency }: UpdateMaintenanceRequestVariables) => {
      const updateData: Partial<MaintenanceRequest> = {}

      if (status) updateData.status = status
      if (equipmentName) updateData.equipmentName = equipmentName
      if (description !== undefined) updateData.description = description
      if (urgency) updateData.urgency = urgency

      // Only update engineerId if explicitly provided
      if (engineerId) updateData.engineerId = engineerId

      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').update(requestId, updateData)
      return request
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-requests'] })
    },
  })

  return {
    requests: data,
    isLoading,
    error: error as Error | null,
    createRequest: async (variables: CreateMaintenanceRequestVariables) => {
      return createMutation.mutateAsync(variables)
    },
    isCreating: createMutation.isPending,
    acceptRequest: async (requestId: string, engineerId: string) => {
      await acceptMutation.mutateAsync({ requestId, engineerId })
    },
    updateRequestStatus: async (requestId: string, status: MaintenanceStatus) => {
      await updateStatusMutation.mutateAsync({ requestId, status })
    },
    updateRequest: async (variables: UpdateMaintenanceRequestVariables) => {
      await updateMutation.mutateAsync(variables)
    },
    isUpdating: updateMutation.isPending || updateStatusMutation.isPending || acceptMutation.isPending,
  }
}

// Get a single maintenance request by ID
export function useMaintenanceRequest(requestId: string | undefined) {
  return useQuery({
    queryKey: ['maintenance-request', requestId],
    queryFn: async () => {
      if (!requestId) return null
      const request = await blink.db.table<MaintenanceRequest>('maintenance_requests').get(requestId)
      return request
    },
    enabled: !!requestId,
  })
}

// Count requests by status (useful for badges/dashboards)
export function useMaintenanceCounts(userId: string | undefined, role: 'hospital' | 'engineer') {
  return useQuery({
    queryKey: ['maintenance-counts', role, userId],
    queryFn: async () => {
      if (!userId) return {}

      let requests: MaintenanceRequest[]

      if (role === 'hospital') {
        requests = await blink.db.table<MaintenanceRequest>('maintenance_requests').list({
          where: { hospitalId: userId },
        })
      } else {
        requests = await blink.db.table<MaintenanceRequest>('maintenance_requests').list({
          where: { engineerId: userId },
        })
      }

      // Count by status
      const counts: Record<MaintenanceStatus, number> = {
        pending: 0,
        accepted: 0,
        in_progress: 0,
        completed: 0,
        cancelled: 0,
      }

      requests.forEach((req) => {
        if (req.status in counts) {
          counts[req.status as MaintenanceStatus]++
        }
      })

      return counts
    },
    enabled: !!userId && !!role,
  })
}
