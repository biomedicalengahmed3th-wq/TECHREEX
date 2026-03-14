import React, { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { 
  Stethoscope, 
  Hospital, 
  Users, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  MapPin,
  Building2,
  Briefcase
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useUpsertProfile } from '@/hooks/useProfile'
import { useDocuments } from '@/hooks/useDocuments'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type Role = 'engineer' | 'hospital'
type Step = 1 | 2 | 3

export default function Onboarding() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const { upsertProfile, isPending: isUpserting } = useUpsertProfile()
  const { uploadDocument, isUploading } = useDocuments(user?.id)

  const [step, setStep] = useState<Step>(1)
  const [role, setRole] = useState<Role | null>(null)
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    specialty: '',
    hospitalName: '',
    location: '',
  })
  const [file, setFile] = useState<File | null>(null)

  // Redirect if profile already exists
  React.useEffect(() => {
    if (profile) {
      navigate({ to: '/dashboard' })
    }
  }, [profile, navigate])

  const handleNext = () => setStep((s) => (s + 1) as Step)
  const handleBack = () => setStep((s) => (s - 1) as Step)

  const handleSubmit = async () => {
    if (!user || !role) return

    try {
      // Step 1: Create Profile
      await upsertProfile({
        userId: user.id,
        data: {
          role,
          displayName: formData.displayName,
          bio: formData.bio,
          specialty: role === 'engineer' ? formData.specialty : undefined,
          hospitalName: role === 'hospital' ? formData.hospitalName : undefined,
          location: formData.location,
          status: 'pending_verification'
        }
      })

      // Step 2: Upload Document if exists
      if (file) {
        await uploadDocument({
          userId: user.id,
          file,
          type: role === 'engineer' ? 'certificate' : 'registration'
        })
      }

      toast.success('Onboarding complete! Your profile is being reviewed.')
      await refreshProfile()
      navigate({ to: '/dashboard' })
    } catch (error) {
      console.error('Onboarding failed:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFBFF] py-12 px-6 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Progress Tracker */}
        <div className="flex items-center justify-between mb-12 px-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center group">
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300",
                  step === s 
                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110" 
                    : step > s 
                      ? "bg-primary/20 text-primary" 
                      : "bg-white border-2 text-muted-foreground"
                )}
              >
                {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div className={cn(
                  "h-1 w-16 mx-4 rounded-full transition-all duration-500",
                  step > s ? "bg-primary" : "bg-border"
                )} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Role Selection */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold text-center mb-4 tracking-tight">Choose Your Path</h1>
            <p className="text-muted-foreground text-center mb-12 text-lg">Are you providing services or managing a facility?</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <Card 
                className={cn(
                  "relative cursor-pointer transition-all duration-300 border-2 overflow-hidden group",
                  role === 'engineer' 
                    ? "border-primary bg-primary/5 ring-4 ring-primary/10" 
                    : "border-border hover:border-primary/40 hover:bg-white"
                )}
                onClick={() => setRole('engineer')}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-125"></div>
                <CardHeader>
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors",
                    role === 'engineer' ? "bg-primary text-white" : "bg-secondary text-primary"
                  )}>
                    <Users className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-2xl font-bold">Biomedical Engineer</CardTitle>
                  <CardDescription className="text-base">I want to provide specialized maintenance and repair services.</CardDescription>
                </CardHeader>
              </Card>

              <Card 
                className={cn(
                  "relative cursor-pointer transition-all duration-300 border-2 overflow-hidden group",
                  role === 'hospital' 
                    ? "border-primary bg-primary/5 ring-4 ring-primary/10" 
                    : "border-border hover:border-primary/40 hover:bg-white"
                )}
                onClick={() => setRole('hospital')}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-125"></div>
                <CardHeader>
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors",
                    role === 'hospital' ? "bg-primary text-white" : "bg-secondary text-primary"
                  )}>
                    <Hospital className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-2xl font-bold">Hospital/Clinic</CardTitle>
                  <CardDescription className="text-base">I need to manage my equipment and find certified experts.</CardDescription>
                </CardHeader>
              </Card>
            </div>

            <div className="flex justify-end">
              <Button 
                onClick={handleNext} 
                disabled={!role} 
                size="lg" 
                className="rounded-full px-10 h-14 text-lg font-bold shadow-lg"
              >
                Next Step <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Profile Info */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold text-center mb-4 tracking-tight">Tell Us About You</h1>
            <p className="text-muted-foreground text-center mb-12 text-lg">Complete your professional profile for verification.</p>
            
            <Card className="border-none shadow-xl mb-12">
              <CardContent className="pt-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <Users className="w-4 h-4" /> Full Display Name
                    </Label>
                    <Input 
                      placeholder="e.g. Dr. John Doe or City General Hospital" 
                      value={formData.displayName}
                      onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                      className="h-12 text-lg focus:ring-primary/20 border-primary/10"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> Location
                    </Label>
                    <Input 
                      placeholder="City, State" 
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="h-12 text-lg focus:ring-primary/20 border-primary/10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    {role === 'engineer' ? <Briefcase className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                    {role === 'engineer' ? 'Area of Specialty' : 'Organization Name'}
                  </Label>
                  <Input 
                    placeholder={role === 'engineer' ? 'e.g. Imaging Systems, Cardiology' : 'e.g. St. Jude Children Hospital'} 
                    value={role === 'engineer' ? formData.specialty : formData.hospitalName}
                    onChange={(e) => setFormData(
                      role === 'engineer' 
                        ? {...formData, specialty: e.target.value} 
                        : {...formData, hospitalName: e.target.value}
                    )}
                    className="h-12 text-lg focus:ring-primary/20 border-primary/10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Short Bio
                  </Label>
                  <Textarea 
                    placeholder="Briefly describe your experience or facility..." 
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    rows={4}
                    className="text-lg focus:ring-primary/20 border-primary/10 resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button onClick={handleBack} variant="ghost" size="lg" className="rounded-full px-8 h-14 font-bold">
                <ArrowLeft className="mr-2 w-5 h-5" /> Back
              </Button>
              <Button 
                onClick={handleNext} 
                size="lg" 
                className="rounded-full px-10 h-14 text-lg font-bold shadow-lg"
                disabled={!formData.displayName || !formData.location}
              >
                Next Step <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Verification */}
        {step === 3 && (
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold text-center mb-4 tracking-tight">Verify Your Account</h1>
            <p className="text-muted-foreground text-center mb-12 text-lg">Upload proof of certification or registration.</p>
            
            <Card className="border-none shadow-xl mb-12">
              <CardContent className="pt-12 pb-12">
                <div 
                  className={cn(
                    "border-4 border-dashed rounded-3xl p-12 flex flex-col items-center text-center transition-all duration-300 relative group",
                    file ? "border-primary bg-primary/5" : "border-primary/10 hover:border-primary/30"
                  )}
                >
                  <input 
                    type="file" 
                    id="doc-upload"
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  
                  {file ? (
                    <>
                      <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 text-primary animate-bounce">
                        <CheckCircle2 className="w-10 h-10" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2 text-foreground">{file.name}</h3>
                      <p className="text-muted-foreground font-medium mb-6">File selected successfully.</p>
                      <Button variant="outline" className="rounded-full border-primary/20 text-primary">Change File</Button>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                        <Upload className="w-10 h-10" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2 text-foreground">Click or Drag to Upload</h3>
                      <p className="text-muted-foreground font-medium mb-4">
                        {role === 'engineer' 
                          ? 'Certification, Diploma, or License' 
                          : 'Hospital Registration or Operating License'}
                      </p>
                      <p className="text-sm text-muted-foreground/60 italic max-w-xs">Supports PDF, JPG, PNG (Max 5MB)</p>
                    </>
                  )}
                </div>
                
                <div className="mt-10 flex gap-4 p-6 bg-secondary/30 rounded-2xl border border-primary/10">
                  <AlertCircle className="w-6 h-6 text-primary shrink-0" />
                  <p className="text-sm text-secondary-foreground leading-relaxed">
                    Verification usually takes 24-48 hours. You will have limited access to the platform until your documents are reviewed by our medical board.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button onClick={handleBack} variant="ghost" size="lg" className="rounded-full px-8 h-14 font-bold">
                <ArrowLeft className="mr-2 w-5 h-5" /> Back
              </Button>
              <Button 
                onClick={handleSubmit} 
                size="lg" 
                className="rounded-full px-12 h-14 text-lg font-bold shadow-lg bg-primary hover:bg-primary/90"
                disabled={isUpserting || isUploading}
              >
                {isUpserting || isUploading ? (
                   <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  <>Complete Registration</>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
