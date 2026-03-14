import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { 
  PlusCircle, 
  ClipboardCheck, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  Wrench, 
  CheckCircle,
  Calendar,
  Zap,
  ArrowUpRight,
  Stethoscope,
  Filter,
  Search
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useMaintenance, useMaintenanceCounts } from '@/hooks/useMaintenance'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <Card className="border-none shadow-sm overflow-hidden relative group hover:shadow-md transition-shadow">
    <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110 opacity-10", color)}></div>
    <CardContent className="pt-6 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", color.replace('bg-', 'bg-').replace('/10', '/20'))}>
          <Icon className={cn("w-5 h-5", color.replace('bg-', 'text-').replace('/10', ''))} />
        </div>
        {trend && (
          <Badge variant="outline" className="text-[10px] font-bold border-green-200 bg-green-50 text-green-700">
            {trend}
          </Badge>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-3xl font-bold tracking-tight text-foreground">{value}</h3>
      </div>
    </CardContent>
  </Card>
)

const RequestItem = ({ request, onClick }: any) => {
  const urgencyColors = {
    low: 'bg-blue-100 text-blue-700',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700 border-red-200 animate-pulse',
  }

  const statusColors = {
    pending: 'bg-slate-100 text-slate-700',
    accepted: 'bg-sky-100 text-sky-700',
    in_progress: 'bg-indigo-100 text-indigo-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-rose-100 text-rose-700',
  }

  return (
    <div 
      onClick={onClick}
      className="group flex items-center justify-between p-4 rounded-xl border border-transparent hover:border-primary/10 hover:bg-primary/5 transition-all cursor-pointer"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105",
          request.status === 'completed' ? "bg-green-100 text-green-600" : "bg-primary/10 text-primary"
        )}>
          {request.status === 'completed' ? <CheckCircle className="w-6 h-6" /> : <Wrench className="w-6 h-6" />}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-foreground truncate mb-1">{request.equipmentName}</h4>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
            <span className="w-1 h-1 rounded-full bg-border"></span>
            <Badge className={cn("text-[10px] h-5 px-2 font-bold uppercase tracking-tighter", urgencyColors[request.urgency as keyof typeof urgencyColors])}>
              {request.urgency}
            </Badge>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <Badge className={cn("hidden sm:inline-flex text-[10px] h-6 px-3 font-bold uppercase tracking-wider", statusColors[request.status as keyof typeof statusColors])}>
          {request.status.replace('_', ' ')}
        </Badge>
        <div className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
          <ChevronRight className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  
  const { requests, isLoading } = useMaintenance({ 
    role: profile?.role || 'engineer', 
    userId: user?.id || '' 
  })
  
  const { data: counts } = useMaintenanceCounts(user?.id, profile?.role || 'engineer')

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    )
  }

  const isHospital = profile?.role === 'hospital'
  const activeRequests = requests?.filter(r => r.status !== 'completed' && r.status !== 'cancelled') || []
  const recentRequests = requests?.slice(0, 5) || []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome, {profile?.displayName || 'User'}</h2>
          <p className="text-muted-foreground font-medium">Here's what's happening at your facility today.</p>
        </div>
        {isHospital && (
          <Button 
            onClick={() => navigate({ to: '/requests' })} 
            size="lg" 
            className="rounded-full px-6 h-12 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            <PlusCircle className="mr-2 w-5 h-5" /> Create New Request
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Requests" 
          value={counts?.pending || 0 + (counts?.in_progress || 0) + (counts?.accepted || 0)} 
          icon={Clock} 
          color="bg-primary/10" 
          trend="+12% this month"
        />
        <StatCard 
          title="Completed" 
          value={counts?.completed || 0} 
          icon={ClipboardCheck} 
          color="bg-green-500/10" 
        />
        <StatCard 
          title="Critical Alerts" 
          value={requests?.filter(r => r.urgency === 'critical' && r.status !== 'completed').length || 0} 
          icon={AlertCircle} 
          color="bg-red-500/10" 
        />
        <StatCard 
          title="Verified Status" 
          value={profile?.status === 'active' ? 'Verified' : 'Pending'} 
          icon={CheckCircle} 
          color="bg-amber-500/10" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-4 bg-white">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold tracking-tight">
                {isHospital ? 'Recent Maintenance Requests' : 'Available Requests Feed'}
              </CardTitle>
              <CardDescription className="font-medium">
                {isHospital ? 'Track the status of your equipment repairs.' : 'New opportunities in your local area.'}
              </CardDescription>
            </div>
            <Button variant="ghost" onClick={() => navigate({ to: '/requests' })} className="text-primary font-bold hover:bg-primary/5">
              View All <ArrowUpRight className="ml-1 w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/50 border-t">
              {recentRequests.length > 0 ? (
                recentRequests.map(request => (
                  <RequestItem 
                    key={request.id} 
                    request={request} 
                    onClick={() => navigate({ to: '/requests' })} 
                  />
                ))
              ) : (
                <div className="py-20 flex flex-col items-center justify-center text-center px-4">
                  <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mb-4 text-muted-foreground">
                    <Zap className="w-8 h-8 opacity-20" />
                  </div>
                  <h3 className="text-lg font-bold mb-1">No requests found</h3>
                  <p className="text-muted-foreground max-w-xs">Everything looks good! New maintenance tasks will appear here.</p>
                </div>
              )}
            </div>
          </CardContent>
          {recentRequests.length > 0 && (
            <CardFooter className="bg-secondary/20 py-4 flex justify-center border-t">
              <Button variant="link" onClick={() => navigate({ to: '/requests' })} className="text-primary font-bold">
                Manage all {requests?.length} requests
              </Button>
            </CardFooter>
          )}
        </Card>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <Card className="border-none shadow-sm bg-[#134E4A] text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <CardHeader>
              <CardTitle className="text-lg font-bold">Quick Verification</CardTitle>
              <CardDescription className="text-white/60">Keep your certifications up to date.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-1">
                  <span>Profile Strength</span>
                  <span>75%</span>
                </div>
                <Progress value={75} className="h-2 bg-white/10" />
              </div>
              <Button variant="outline" className="w-full rounded-full border-white/20 hover:bg-white/10 text-white">
                Update Documents
              </Button>
            </CardContent>
          </Card>

          {/* Tips/Resources */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Resource Center</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: 'Best practices for MRI maintenance', type: 'Guide' },
                { title: 'Compliance standards 2024 update', type: 'News' },
                { title: 'New certification requirements', type: 'Policy' },
              ].map((item, i) => (
                <div key={i} className="group flex items-center gap-3 cursor-pointer">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold truncate max-w-[180px]">{item.title}</h5>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{item.type}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
