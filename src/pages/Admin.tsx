import React from 'react'
import { 
  useAdminDashboardStats, 
  useAdminUsers, 
  useAdminPendingDocuments, 
  useUpdateUserStatus, 
  useUpdateDocumentStatus,
  useAdminMaintenanceRequests
} from '@/hooks/useAdmin'
import { 
  Users, 
  ShieldCheck, 
  ClipboardList, 
  UserX, 
  UserCheck, 
  Eye, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export default function Admin() {
  const stats = useAdminDashboardStats()
  const { data: users, isLoading: usersLoading } = useAdminUsers()
  const { data: pendingDocs, isLoading: docsLoading } = useAdminPendingDocuments()
  const { data: requests, isLoading: requestsLoading } = useAdminMaintenanceRequests()
  
  const updateUserStatus = useUpdateUserStatus()
  const updateDocStatus = useUpdateDocumentStatus()

  const handleToggleUserStatus = (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active'
    updateUserStatus.mutate({ userId, status: newStatus as any }, {
      onSuccess: () => toast.success(`User status updated to ${newStatus}`),
      onError: () => toast.error('Failed to update user status')
    })
  }

  const handleUpdateDocStatus = (documentId: string, status: 'approved' | 'rejected') => {
    updateDocStatus.mutate({ documentId, status }, {
      onSuccess: () => toast.success(`Document ${status} successfully`),
      onError: () => toast.error('Failed to update document status')
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-emerald-500 hover:bg-emerald-600">Active</Badge>
      case 'suspended':
        return <Badge variant="destructive">Suspended</Badge>
      case 'pending':
        return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-200">Pending</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return <Badge variant="destructive" className="animate-pulse">Critical</Badge>
      case 'high':
        return <Badge className="bg-orange-500 hover:bg-orange-600">High</Badge>
      case 'medium':
        return <Badge className="bg-amber-500 hover:bg-amber-600">Medium</Badge>
      default:
        return <Badge variant="secondary">Low</Badge>
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, verify credentials, and oversee platform activity.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.engineersCount} Engineers, {stats.hospitalsCount} Hospitals
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
            <ShieldCheck className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingVerifications}</div>
            <p className="text-xs text-muted-foreground">Requires immediate attention</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
            <ClipboardList className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openRequests}</div>
            <p className="text-xs text-muted-foreground">Active maintenance jobs</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.criticalRequests}</div>
            <p className="text-xs text-muted-foreground">High urgency maintenance</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="verifications" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 h-12">
          <TabsTrigger value="verifications" className="text-base">Verifications</TabsTrigger>
          <TabsTrigger value="users" className="text-base">Users Management</TabsTrigger>
          <TabsTrigger value="requests" className="text-base">Requests Oversight</TabsTrigger>
        </TabsList>

        {/* Verifications Tab */}
        <TabsContent value="verifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Credential Verification</CardTitle>
              <CardDescription>Review and approve professional documents from engineers and hospitals.</CardDescription>
            </CardHeader>
            <CardContent>
              {docsLoading ? (
                <div className="py-12 flex justify-center"><Clock className="animate-spin text-primary" /></div>
              ) : pendingDocs?.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">No pending verifications at this time.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submitted At</TableHead>
                      <TableHead>File</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingDocs?.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-mono text-xs">{doc.userId}</TableCell>
                        <TableCell className="capitalize">{doc.type}</TableCell>
                        <TableCell>{format(new Date(doc.createdAt), 'MMM d, yyyy')}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" asChild>
                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          </Button>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                            onClick={() => handleUpdateDocStatus(doc.id, 'approved')}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
                            onClick={() => handleUpdateDocStatus(doc.id, 'rejected')}
                          >
                            <XCircle className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>View and manage all registered users on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="py-12 flex justify-center"><Clock className="animate-spin text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Active/Suspended</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((user) => (
                      <TableRow key={user.userId}>
                        <TableCell className="font-medium">{user.displayName || 'Unnamed User'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{user.role}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell>{format(new Date(user.createdAt), 'MMM d, yyyy')}</TableCell>
                        <TableCell className="text-right">
                          <Switch 
                            checked={user.status === 'active'} 
                            onCheckedChange={() => handleToggleUserStatus(user.userId, user.status)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Requests Tab */}
        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Requests Oversight</CardTitle>
              <CardDescription>Monitor all maintenance requests across the platform.</CardDescription>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="py-12 flex justify-center"><Clock className="animate-spin text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests?.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.equipmentName}</TableCell>
                        <TableCell>{getUrgencyBadge(req.urgency)}</TableCell>
                        <TableCell>
                          <Badge className="capitalize" variant="secondary">{req.status.replace('_', ' ')}</Badge>
                        </TableCell>
                        <TableCell>{format(new Date(req.createdAt), 'MMM d, yyyy')}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4 mr-1" /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
