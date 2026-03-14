import React, { useState } from 'react'
import { 
  UserCircle, 
  Mail, 
  MapPin, 
  Briefcase, 
  Building2, 
  FileText, 
  ShieldCheck, 
  LogOut, 
  Upload, 
  CheckCircle2, 
  Clock, 
  Trash2,
  ChevronRight,
  Stethoscope,
  PenLine,
  Save,
  Globe,
  Plus
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useUpsertProfile } from '@/hooks/useProfile'
import { useDocuments } from '@/hooks/useDocuments'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function Profile() {
  const { user, profile, logout, refreshProfile } = useAuth()
  const { upsertProfile, isPending: isUpdatingProfile } = useUpsertProfile()
  const { documents, uploadDocument, deleteDocument, isUploading } = useDocuments(user?.id)

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    bio: profile?.bio || '',
    specialty: profile?.specialty || '',
    hospitalName: profile?.hospitalName || '',
    location: profile?.location || '',
  })

  const handleUpdateProfile = async () => {
    if (!user || !profile) return
    try {
      await upsertProfile({
        userId: user.id,
        data: {
          role: profile.role,
          ...formData,
        }
      })
      setIsEditing(false)
      toast.success('Profile updated successfully!')
      await refreshProfile()
    } catch (error) {
      toast.error('Failed to update profile.')
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !profile || !e.target.files?.[0]) return
    const file = e.target.files[0]
    try {
      await uploadDocument({
        userId: user.id,
        file,
        type: profile.role === 'engineer' ? 'certificate' : 'registration'
      })
      toast.success('Document uploaded for verification!')
    } catch (error) {
      toast.error('Failed to upload document.')
    }
  }

  const handleDeleteDoc = async (docId: string) => {
    try {
      await deleteDocument(docId)
      toast.success('Document removed.')
    } catch (error) {
      toast.error('Failed to remove document.')
    }
  }

  const userInitials = profile?.displayName?.substring(0, 2).toUpperCase() || 'U'
  const isHospital = profile?.role === 'hospital'

  return (
    <div className="space-y-12">
      {/* Profile Header */}
      <div className="relative pt-16">
        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-r from-primary/10 via-secondary/40 to-primary/10 rounded-3xl -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center md:items-end gap-8 px-8">
          <div className="relative group">
            <Avatar className="h-40 w-40 border-8 border-white shadow-2xl rounded-full overflow-hidden">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`} />
              <AvatarFallback className="text-4xl font-bold bg-primary/10 text-primary">{userInitials}</AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-8 border-white">
              <Upload className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <div className="flex-1 text-center md:text-left pb-4 space-y-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground">{profile?.displayName || 'Set Your Name'}</h1>
                <Badge className={cn("text-xs font-bold uppercase py-1 px-4 tracking-wider shadow-sm", profile?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>
                  {profile?.status?.replace('_', ' ') || 'Pending'}
                </Badge>
              </div>
              <p className="text-lg font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                {isHospital ? <Building2 className="w-5 h-5" /> : <Briefcase className="w-5 h-5 text-primary" />}
                {isHospital ? profile?.hospitalName : profile?.specialty}
                <span className="w-1.5 h-1.5 rounded-full bg-border mx-1"></span>
                <span className="flex items-center gap-1.5"><MapPin className="w-5 h-5" /> {profile?.location || 'Location Not Set'}</span>
              </p>
            </div>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? "outline" : "default"} className="rounded-full px-8 h-12 font-bold shadow-lg">
                {isEditing ? 'Cancel Edit' : <><PenLine className="w-4 h-4 mr-2" /> Edit Profile</>}
              </Button>
              <Button onClick={() => logout()} variant="ghost" className="rounded-full h-12 px-6 font-bold text-destructive hover:bg-destructive/5">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Profile Info */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b flex flex-row items-center justify-between py-6">
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold tracking-tight">Professional Information</CardTitle>
                <CardDescription className="font-medium">Details about your professional status and experience.</CardDescription>
              </div>
              {isEditing && (
                <Button onClick={handleUpdateProfile} disabled={isUpdatingProfile} className="rounded-full px-6 h-10 font-bold bg-primary shadow-md">
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-8 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <UserCircle className="w-4 h-4" /> Full Display Name
                  </Label>
                  {isEditing ? (
                    <Input 
                      value={formData.displayName} 
                      onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                      className="h-12 text-lg focus:ring-primary/20 border-primary/10 bg-secondary/20"
                    />
                  ) : (
                    <p className="text-lg font-bold p-3 bg-secondary/30 rounded-xl border border-primary/5">{profile?.displayName}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Globe className="w-4 h-4" /> Location
                  </Label>
                  {isEditing ? (
                    <Input 
                      value={formData.location} 
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="h-12 text-lg focus:ring-primary/20 border-primary/10 bg-secondary/20"
                    />
                  ) : (
                    <p className="text-lg font-bold p-3 bg-secondary/30 rounded-xl border border-primary/5">{profile?.location || 'Not Specified'}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    {isHospital ? <Building2 className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                    {isHospital ? 'Hospital/Facility Name' : 'Specialization & Expertise'}
                  </Label>
                  {isEditing ? (
                    <Input 
                      value={isHospital ? formData.hospitalName : formData.specialty} 
                      onChange={(e) => setFormData(isHospital ? {...formData, hospitalName: e.target.value} : {...formData, specialty: e.target.value})}
                      className="h-12 text-lg focus:ring-primary/20 border-primary/10 bg-secondary/20"
                    />
                  ) : (
                    <p className="text-lg font-bold p-3 bg-secondary/30 rounded-xl border border-primary/5">
                      {isHospital ? profile?.hospitalName : profile?.specialty || 'Not Specified'}
                    </p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Professional Bio
                  </Label>
                  {isEditing ? (
                    <Textarea 
                      value={formData.bio} 
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      className="text-lg focus:ring-primary/20 border-primary/10 bg-secondary/20 resize-none"
                      rows={5}
                    />
                  ) : (
                    <div className="p-6 bg-secondary/30 rounded-xl border border-primary/5 italic text-lg leading-relaxed text-foreground">
                      "{profile?.bio || 'No bio provided yet.'}"
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Documents & Account */}
        <div className="space-y-12">
          {/* Documents Card */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-[#0D9488] text-white py-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> Professional Verification
              </CardTitle>
              <CardDescription className="text-white/60 font-medium">Verified documents ensure trust.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                {documents && documents.length > 0 ? (
                  documents.map((doc) => (
                    <div key={doc.id} className="group flex items-center justify-between p-4 bg-secondary/30 rounded-2xl border border-primary/5 hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold uppercase tracking-tight truncate max-w-[120px]">{doc.type}</p>
                          <Badge variant="outline" className={cn(
                            "text-[8px] h-4 font-bold uppercase px-1.5",
                            doc.status === 'approved' ? 'border-green-200 bg-green-50 text-green-700' : 'border-amber-200 bg-amber-50 text-amber-700'
                          )}>
                            {doc.status}
                          </Badge>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDeleteDoc(doc.id)} 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full h-8 w-8"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center text-center px-4 bg-secondary/10 rounded-3xl border-2 border-dashed">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-4 text-muted-foreground/30">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No Documents Found</p>
                  </div>
                )}
              </div>

              <div className="relative">
                <input 
                  type="file" 
                  className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                <Button className="w-full rounded-full h-12 font-bold shadow-md flex items-center justify-center gap-2">
                  {isUploading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <><Plus className="w-5 h-5" /> Upload New Certificate</>}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Account Summary */}
          <Card className="border-none shadow-sm overflow-hidden bg-white">
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-lg font-bold">Account Summary</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between p-4 bg-[#FAFBFF] rounded-2xl border border-primary/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Primary Email</p>
                    <p className="text-sm font-bold truncate max-w-[150px]">{user?.email}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[8px] font-bold uppercase px-1.5 border-primary/20 bg-primary/5 text-primary">Verified</Badge>
              </div>

              <div className="flex items-center justify-between p-4 bg-[#FAFBFF] rounded-2xl border border-primary/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Member Since</p>
                    <p className="text-sm font-bold">{new Date(profile?.createdAt || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-[#FAFBFF] border-t p-6">
              <p className="text-xs font-medium text-muted-foreground text-center w-full leading-relaxed">
                Your account is protected by industry-standard encryption. Data is stored securely and compliant with medical privacy standards.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
