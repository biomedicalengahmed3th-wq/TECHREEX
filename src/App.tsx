import React from 'react'
import { 
  createRootRoute, 
  createRoute, 
  createRouter, 
  RouterProvider, 
  Outlet, 
  useLocation,
  Navigate
} from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'
import { useAuth } from '@/hooks/useAuth'
import { AppLayout } from '@/components/layout/AppLayout'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Requests from './pages/Requests'
import Profile from './pages/Profile'
import Admin from './pages/Admin'

// Root Route
const Root = () => {
  const { isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-primary font-bold animate-pulse">Initializing MediTech...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Outlet />
      <Toaster position="top-center" richColors />
    </>
  )
}

const rootRoute = createRootRoute({
  component: Root,
})

// 1. Auth Guard (Requires User)
const AuthGuard = () => {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  if (!user) return <Navigate to="/login" />
  return <Outlet />
}

const authGuardRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth-guard',
  component: AuthGuard,
})

// 2. Profile Guard (Requires Profile, wraps with AppLayout)
const ProfileGuard = () => {
  const { profile, isLoading } = useAuth()
  const location = useLocation()
  
  if (isLoading) return null
  
  if (!profile) {
    return <Navigate to="/onboarding" />
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

const profileGuardRoute = createRoute({
  getParentRoute: () => authGuardRoute,
  id: 'profile-guard',
  component: ProfileGuard,
})

// 3. Admin Guard (Requires Admin Role)
const AdminGuard = () => {
  const { profile, isLoading } = useAuth()
  
  if (isLoading) return null
  
  if (profile?.role !== 'admin') {
    return <Navigate to="/dashboard" />
  }

  return <Outlet />
}

const adminGuardRoute = createRoute({
  getParentRoute: () => profileGuardRoute,
  id: 'admin-guard',
  component: AdminGuard,
})

// Public Routes
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: Login,
})

// Onboarding (Needs Auth but no Profile yet)
const onboardingRoute = createRoute({
  getParentRoute: () => authGuardRoute,
  path: '/onboarding',
  component: Onboarding,
})

// App Routes (Needs Auth AND Profile)
const dashboardRoute = createRoute({
  getParentRoute: () => profileGuardRoute,
  path: '/dashboard',
  component: Dashboard,
})

const requestsRoute = createRoute({
  getParentRoute: () => profileGuardRoute,
  path: '/requests',
  component: Requests,
})

const profileRoute = createRoute({
  getParentRoute: () => profileGuardRoute,
  path: '/profile',
  component: Profile,
})

const adminRoute = createRoute({
  getParentRoute: () => adminGuardRoute,
  path: '/admin',
  component: Admin,
})

// Build the route tree
const routeTree = rootRoute.addChildren([
  homeRoute,
  loginRoute,
  authGuardRoute.addChildren([
    onboardingRoute,
    profileGuardRoute.addChildren([
      dashboardRoute,
      requestsRoute,
      profileRoute,
      adminGuardRoute.addChildren([
        adminRoute,
      ]),
    ]),
  ]),
])

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function App() {
  return <RouterProvider router={router} />
}

export default App 
