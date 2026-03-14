import { useEffect, useState, useCallback } from 'react'
import { blink } from '@/blink/client'
import { useQuery, useQueryClient } from '@tanstack/react-query'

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

interface AuthState {
  user: ReturnType<typeof blink.auth.me> extends Promise<infer T> ? T : never
  profile: Profile | null
  isLoading: boolean
}

interface UseAuthReturn extends Omit<AuthState, 'user'> {
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
  // Expose user for cases where it's needed directly
  user: AuthState['user']
}

const PROFILE_QUERY_KEY = ['profile']

export function useAuth(): UseAuthReturn {
  const queryClient = useQueryClient()
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    isLoading: true,
  })

  // Fetch profile from database
  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    try {
      const profiles = await blink.db.table<Profile>('profiles').get(userId)
      if (profiles) {
        return {
          userId: profiles.userId,
          role: profiles.role,
          status: profiles.status,
          displayName: profiles.displayName,
          bio: profiles.bio,
          specialty: profiles.specialty,
          hospitalName: profiles.hospitalName,
          location: profiles.location,
          createdAt: profiles.createdAt,
        }
      }
      return null
    } catch (error) {
      console.error('Error fetching profile:', error)
      return null
    }
  }, [])

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged(async (state) => {
      if (state.isAuthenticated && state.user) {
        const userId = state.user.id
        const profile = await fetchProfile(userId)
        setAuthState({
          user: state.user,
          profile,
          isLoading: false,
        })
      } else {
        setAuthState({
          user: null,
          profile: null,
          isLoading: false,
        })
      }
    })

    return () => unsubscribe()
  }, [fetchProfile])

  // Logout function
  const logout = useCallback(async () => {
    try {
      await blink.auth.signOut()
      queryClient.clear()
    } catch (error) {
      console.error('Error logging out:', error)
      throw error
    }
  }, [queryClient])

  // Refresh profile function
  const refreshProfile = useCallback(async () => {
    if (authState.user) {
      const profile = await fetchProfile(authState.user.id)
      setAuthState((prev) => ({
        ...prev,
        profile,
      }))
      // Invalidate any cached profile queries
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY })
    }
  }, [authState.user, fetchProfile, queryClient])

  return {
    user: authState.user,
    profile: authState.profile,
    isLoading: authState.isLoading,
    logout,
    refreshProfile,
  }
}

// Hook to fetch profile with React Query (for when you just need the profile data)
export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async () => {
      if (!userId) return null
      const profiles = await blink.db.table<Profile>('profiles').get(userId)
      return profiles
    },
    enabled: !!userId,
  })
}
