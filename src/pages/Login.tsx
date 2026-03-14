import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Stethoscope, ShieldCheck, Mail, ArrowRight } from 'lucide-react'
import { blink } from '@/blink/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'

export default function Login() {
  const { user, profile, isLoading } = useAuth()
  const navigate = useNavigate()

  React.useEffect(() => {
    if (!isLoading && user) {
      if (!profile) {
        navigate({ to: '/onboarding' })
      } else {
        navigate({ to: '/dashboard' })
      }
    }
  }, [user, profile, isLoading, navigate])

  const handleLogin = async () => {
    try {
      await blink.auth.login()
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFBFF]">
      {/* Brand Side */}
      <div className="hidden md:flex flex-1 bg-primary relative overflow-hidden items-center justify-center p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl -mr-48 -mt-48 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl -ml-48 -mb-48 animate-pulse"></div>
        
        <div className="relative z-10 max-w-lg text-white">
          <div className="flex items-center gap-3 mb-12">
            <div className="p-2 bg-white rounded-xl shadow-lg">
              <Stethoscope className="w-8 h-8 text-primary" />
            </div>
            <span className="font-bold text-3xl tracking-tight">MediTech Connect</span>
          </div>
          
          <h1 className="text-5xl font-bold mb-8 leading-[1.1] tracking-tight">
            The Professional Network for Biomedical Engineering.
          </h1>
          
          <div className="space-y-6">
            {[
              'Secure professional profiles for verified engineers.',
              'Real-time equipment maintenance tracking.',
              'Integrated compliance and documentation tools.',
              'Global standard for hospital-engineer collaboration.'
            ].map((text, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="mt-1 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <p className="text-white/80 font-medium">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login Side */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        {/* Decorative elements for mobile */}
        <div className="md:hidden absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="md:hidden absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -ml-32 -mb-32"></div>

        <Card className="w-full max-w-md border-none shadow-2xl relative z-10">
          <CardHeader className="space-y-3 pb-8 text-center sm:text-left">
            <div className="md:hidden flex items-center justify-center gap-2 mb-6">
              <div className="p-1.5 bg-primary rounded-lg">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-primary tracking-tight">MediTech Connect</span>
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-foreground">Welcome Back</CardTitle>
            <CardDescription className="text-base text-muted-foreground font-medium">
              Join the elite network of biomedical professionals and hospitals.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-secondary/30 p-4 rounded-xl border border-primary/10 mb-2">
              <p className="text-sm text-secondary-foreground font-medium leading-relaxed">
                MediTech Connect uses secure, passwordless authentication. Simply sign in with your email to receive a secure link.
              </p>
            </div>
            
            <Button 
              onClick={handleLogin} 
              size="lg" 
              className="w-full rounded-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  <span>Sign in with Email</span>
                  <ArrowRight className="ml-1 w-5 h-5" />
                </div>
              )}
            </Button>
          </CardContent>
          <CardFooter className="flex flex-col gap-6 pt-2 pb-10">
            <div className="flex items-center gap-3 w-full">
              <div className="h-px flex-1 bg-border"></div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Secure Access</span>
              <div className="h-px flex-1 bg-border"></div>
            </div>
            
            <p className="text-center text-sm text-muted-foreground px-4">
              By continuing, you agree to our{' '}
              <a href="#" className="text-primary font-bold hover:underline">Terms of Service</a> and{' '}
              <a href="#" className="text-primary font-bold hover:underline">Privacy Policy</a>.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
