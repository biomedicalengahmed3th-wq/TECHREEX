import { useMutation, useQueryClient } from '@tanstack/react-query'
import { blink } from '@/blink/client'

interface Profile {
  userId: string
  role: 'engineer' | 'hospital'
  status: string
  displayName: string | null
  bio: string | null
  specialty: string | null
  hospitalName: string | null
  location: string | null
  createdAt: string
}

interface ProfileData {
  role: 'engineer' | 'hospital'
  displayName?: string
  bio?: string
  specialty?: string
  hospitalName?: string
  location?: string
  status?: string
}

interface UseProfileMutationVariables {
  userId: string
  data: ProfileData
}

interface UseProfileReturn {
  createProfile: (variables: UseProfileMutationVariables) => Promise<void>
  updateProfile: (variables: UseProfileMutationVariables) => Promise<void>
  isCreating: boolean
  isUpdating: boolean
  error: Error | null
}

export function useProfileMutation(): UseProfileReturn {
  const queryClient = useQueryClient()

  // Create profile mutation using upsert
  const createMutation = useMutation({
    mutationFn: async ({ userId, data }: UseProfileMutationVariables) => {
      const profile = await blink.db.table<Profile>('profiles').upsert({
        userId,
        role: data.role,
        status: data.status || 'pending',
        displayName: data.displayName || null,
        bio: data.bio || null,
        specialty: data.specialty || null,
        hospitalName: data.hospitalName || null,
        location: data.location || null,
      })
      return profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: async ({ userId, data }: UseProfileMutationVariables) => {
      const updateData: Partial<Profile> = {}
      if (data.displayName !== undefined) updateData.displayName = data.displayName
      if (data.bio !== undefined) updateData.bio = data.bio
      if (data.specialty !== undefined) updateData.specialty = data.specialty
      if (data.hospitalName !== undefined) updateData.hospitalName = data.hospitalName
      if (data.location !== undefined) updateData.location = data.location
      if (data.status !== undefined) updateData.status = data.status

      const profile = await blink.db.table<Profile>('profiles').update(userId, updateData)
      return profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  return {
    createProfile: async (variables: UseProfileMutationVariables) => {
      await createMutation.mutateAsync(variables)
    },
    updateProfile: async (variables: UseProfileMutationVariables) => {
      await updateMutation.mutateAsync(variables)
    },
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    error: createMutation.error || updateMutation.error,
  }
}

// Create or update profile based on existence
export function useUpsertProfile() {
  const queryClient = useQueryClient()

  const upsertMutation = useMutation({
    mutationFn: async ({ userId, data }: UseProfileMutationVariables) => {
      // Use upsert to create or update profile (handles the case where profile doesn't exist)
      const profile = await blink.db.table<Profile>('profiles').upsert({
        userId,
        role: data.role,
        status: data.status || 'pending',
        displayName: data.displayName || null,
        bio: data.bio || null,
        specialty: data.specialty || null,
        hospitalName: data.hospitalName || null,
        location: data.location || null,
      })
      return profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  return {
    upsertProfile: async (variables: UseProfileMutationVariables) => {
      await upsertMutation.mutateAsync(variables)
    },
    isPending: upsertMutation.isPending,
    isSuccess: upsertMutation.isSuccess,
    error: upsertMutation.error,
  }
}
