import React, { useState } from 'react'
import { 
  PlusCircle, 
  Search, 
  Filter, 
  MoreVertical, 
  Wrench, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileText,
  Calendar,
  History,
  ArrowRight,
  User,
  Building2,
  Trash2,
  ChevronDown
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useMaintenance } from '@/hooks/useMaintenance'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type MaintenanceStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
type MaintenanceUrgency = 'low' | 'medium' | 'high' | 'critical'

export default function Requests() {
  const { user, profile } = useAuth()
  const { 
    requests, 
    isLoading, 
    createRequest, 
    acceptRequest, 
    updateRequestStatus, 
    isCreating, 
    isUpdating 
  } = useMaintenance({ 
    role: profile?.role || 'hospital', 
    userId: user?.id || '' 
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)

  // Form State
  const [newRequest, setNewRequest] = useState({
    equipmentName: '',
    description: '',
    urgency: 'medium' as MaintenanceUrgency
  })

  const handleCreateRequest = async () => {
    if (!user) return
    try {
      await createRequest({
        hospitalId: user.id,
        ...newRequest
      })
      toast.success('Maintenance request created successfully!')
      setIsCreateDialogOpen(false)
      setNewRequest({ equipmentName: '', description: '', urgency: 'medium' })
    } catch (error) {
      toast.error('Failed to create request. Please try again.')
    }
  }

  const handleAcceptRequest = async (requestId: string) => {
    if (!user) return
    try {
      await acceptRequest(requestId, user.id)
      toast.success('You have accepted the request!')
      setIsDetailsDialogOpen(false)
    } catch (error) {
      toast.error('Failed to accept request.')
    }
  }

  const handleUpdateStatus = async (requestId: string, status: MaintenanceStatus) => {
    try {
      await updateRequestStatus(requestId, status)
      toast.success(`Request status updated to ${status.replace('_', ' ')}!`)
      setIsDetailsDialogOpen(false)
    } catch (error) {
      toast.error('Failed to update status.')
    }
  }

  const filteredRequests = requests?.filter(req => {
    const matchesSearch = req.equipmentName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         req.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter
    return matchesSearch && matchesStatus
  }) || []

  const urgencyColors = {
    low: 'bg-blue-100 text-blue-700',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700 border-red-200',
  }

  const statusColors = {
    pending: 'bg-slate-100 text-slate-700',
    accepted: 'bg-sky-100 text-sky-700',
    in_progress: 'bg-indigo-100 text-indigo-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-rose-100 text-rose-700',
  }

  const isHospital = profile?.role === 'hospital'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Maintenance Requests</h2>
          <p className="text-muted-foreground font-medium">Manage and track all equipment service tasks.</p>
        </div>
        {isHospital && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-full px-6 h-12 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                <PlusCircle className="mr-2 w-5 h-5" /> New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-3xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Create Request</DialogTitle>
                <DialogDescription>Submit a new maintenance or repair task for your equipment.</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-6">
                <div className="space-y-2">
                  <Label htmlFor="equipmentName" className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Equipment Name</Label>
                  <Input 
                    id="equipmentName" 
                    placeholder="e.g. GE Healthcare MRI Scanner 1.5T" 
                    value={newRequest.equipmentName}
                    onChange={(e) => setNewRequest({...newRequest, equipmentName: e.target.value})}
                    className="h-12 text-lg focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="urgency" className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Urgency Level</Label>
                  <Select 
                    value={newRequest.urgency} 
                    onValueChange={(val: any) => setNewRequest({...newRequest, urgency: val})}
                  >
                    <SelectTrigger className="h-12 text-lg">
                      <SelectValue placeholder="Select urgency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                      <SelectItem value="critical">Critical (Life Support/ER)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Detailed Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe the issue, error codes, or symptoms..." 
                    value={newRequest.description}
                    onChange={(e) => setNewRequest({...newRequest, description: e.target.value})}
                    rows={4}
                    className="text-lg focus:ring-primary/20 resize-none"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsCreateDialogOpen(false)} className="rounded-full">Cancel</Button>
                <Button 
                  onClick={handleCreateRequest} 
                  className="rounded-full px-8 bg-primary hover:bg-primary/90"
                  disabled={!newRequest.equipmentName || isCreating}
                >
                  {isCreating ? 'Submitting...' : 'Post Request'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search equipment, descriptions..." 
            className="pl-12 h-12 rounded-xl bg-secondary/20 border-none focus:ring-2 ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Badge variant="outline" className="hidden sm:flex h-12 px-4 rounded-xl items-center gap-2 border-primary/10 bg-primary/5 text-primary font-bold">
            <Filter className="w-4 h-4" /> Filters
          </Badge>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-12 w-full md:w-[200px] rounded-xl border-primary/10 focus:ring-2 ring-primary/20 font-bold">
              <SelectValue placeholder="Status: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Requests Table/List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border animate-pulse"></div>
          ))
        ) : filteredRequests.length > 0 ? (
          filteredRequests.map((req) => (
            <Card 
              key={req.id} 
              className="group border-none shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden"
              onClick={() => {
                setSelectedRequest(req)
                setIsDetailsDialogOpen(true)
              }}
            >
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-6 relative">
                  {/* Urgency Stripe */}
                  <div className={cn(
                    "absolute top-0 left-0 w-1.5 h-full",
                    req.urgency === 'critical' ? "bg-red-500" : 
                    req.urgency === 'high' ? "bg-orange-500" : 
                    req.urgency === 'medium' ? "bg-amber-500" : "bg-blue-500"
                  )}></div>

                  <div className="flex items-start gap-5 flex-1 min-w-0">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105",
                      req.status === 'completed' ? "bg-green-100 text-green-600" : "bg-primary/10 text-primary"
                    )}>
                      {req.status === 'completed' ? <CheckCircle className="w-8 h-8" /> : <Wrench className="w-8 h-8" />}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-xl font-bold text-foreground truncate">{req.equipmentName}</h3>
                        <Badge className={cn("text-[10px] h-5 px-2 font-bold uppercase tracking-tighter", urgencyColors[req.urgency as keyof typeof urgencyColors])}>
                          {req.urgency}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-sm line-clamp-1 font-medium italic">
                        {req.description || "No description provided."}
                      </p>
                      <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest pt-1">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(req.createdAt).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> ID: {req.id.substring(0, 8)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-8 justify-between sm:justify-end border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-right flex flex-col items-end">
                      <Badge className={cn("text-[10px] h-6 px-3 font-bold uppercase tracking-wider mb-1.5", statusColors[req.status as keyof typeof statusColors])}>
                        {req.status.replace('_', ' ')}
                      </Badge>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Current Status</p>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-secondary/50 group-hover:bg-primary group-hover:text-white transition-all">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-center bg-white rounded-3xl border border-dashed border-primary/20">
            <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6 text-muted-foreground/30">
              <FileText className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No requests found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
            {isHospital && (
              <Button onClick={() => setIsCreateDialogOpen(true)} variant="link" className="mt-4 text-primary font-bold text-lg">
                Create your first request
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Details Modal */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-3xl p-0 overflow-hidden">
          {selectedRequest && (
            <>
              <div className={cn(
                "h-24 flex items-center px-8 relative",
                urgencyColors[selectedRequest.urgency as keyof typeof urgencyColors]
              )}>
                <div className="relative z-10 flex items-center justify-between w-full">
                  <div>
                    <h2 className="text-2xl font-bold">Request Details</h2>
                    <p className="text-sm font-medium opacity-80 uppercase tracking-widest">
                      {selectedRequest.urgency} Priority Task
                    </p>
                  </div>
                  <Badge className={cn("text-xs font-bold uppercase py-1 px-4 shadow-sm", statusColors[selectedRequest.status as keyof typeof statusColors])}>
                    {selectedRequest.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              </div>

              <div className="p-8 space-y-8">
                <div className="space-y-2">
                  <h3 className="text-3xl font-bold text-foreground tracking-tight">{selectedRequest.equipmentName}</h3>
                  <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Submitted on {new Date(selectedRequest.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 p-6 bg-secondary/30 rounded-2xl border border-primary/10">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hospital ID</p>
                    <p className="font-bold flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> {selectedRequest.hospitalId.substring(0, 12)}...</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Engineer Assigned</p>
                    <p className="font-bold flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" /> 
                      {selectedRequest.engineerId ? selectedRequest.engineerId.substring(0, 12) + '...' : 'Searching...'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Issue Description
                  </p>
                  <p className="text-foreground leading-relaxed font-medium bg-white p-4 rounded-xl border italic">
                    "{selectedRequest.description || "No detailed description provided."}"
                  </p>
                </div>

                {/* Role-based Actions */}
                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  {!isHospital && selectedRequest.status === 'pending' && (
                    <Button 
                      onClick={() => handleAcceptRequest(selectedRequest.id)} 
                      className="flex-1 rounded-full h-14 text-lg font-bold bg-primary shadow-lg shadow-primary/20"
                      disabled={isUpdating}
                    >
                      Accept This Task
                    </Button>
                  )}

                  {!isHospital && selectedRequest.engineerId === user?.id && selectedRequest.status !== 'completed' && (
                    <div className="flex-1 flex gap-3">
                      {selectedRequest.status === 'accepted' && (
                        <Button 
                          onClick={() => handleUpdateStatus(selectedRequest.id, 'in_progress')} 
                          className="flex-1 rounded-full h-14 font-bold bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                          disabled={isUpdating}
                        >
                          Mark: In Progress
                        </Button>
                      )}
                      {selectedRequest.status === 'in_progress' && (
                        <Button 
                          onClick={() => handleUpdateStatus(selectedRequest.id, 'completed')} 
                          className="flex-1 rounded-full h-14 font-bold bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200"
                          disabled={isUpdating}
                        >
                          Mark: Completed
                        </Button>
                      )}
                    </div>
                  )}

                  {isHospital && selectedRequest.status === 'pending' && (
                    <Button variant="destructive" className="flex-1 rounded-full h-14 font-bold opacity-80 hover:opacity-100">
                      <Trash2 className="mr-2 w-5 h-5" /> Cancel Request
                    </Button>
                  )}
                  
                  <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)} className="rounded-full h-14 px-8 font-bold border-2">
                    Close Details
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
