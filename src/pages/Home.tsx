import React from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { 
  Stethoscope, 
  ArrowRight, 
  Settings, 
  ShieldCheck, 
  Clock, 
  BarChart3, 
  CheckCircle2,
  Users,
  Hospital,
  Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'

const FeatureCard = ({ icon: Icon, title, description, color }: { icon: any, title: string, description: string, color: string }) => (
  <Card className="border-none shadow-sm hover:shadow-md transition-shadow duration-300">
    <CardContent className="pt-8">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-6`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-bold mb-3 text-foreground">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </CardContent>
  </Card>
)

export default function Home() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const handleStart = () => {
    if (user) {
      if (!profile) {
        navigate({ to: '/onboarding' })
      } else {
        navigate({ to: '/dashboard' })
      }
    } else {
      navigate({ to: '/login' })
    }
  }

  return (
    <div className="min-h-screen bg-white selection:bg-primary selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary rounded-lg shadow-sm">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-primary tracking-tight">MediTech Connect</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</a>
            <a href="#hospitals" className="text-sm font-medium hover:text-primary transition-colors">Hospitals</a>
            <a href="#engineers" className="text-sm font-medium hover:text-primary transition-colors">Engineers</a>
            <Button onClick={handleStart} className="rounded-full px-6 bg-primary hover:bg-primary/90">
              {user ? 'Go to Dashboard' : 'Get Started'}
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-6 bg-gradient-to-b from-secondary/40 via-white to-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary font-semibold text-sm mb-8 animate-fade-in">
            <Zap className="w-4 h-4 fill-primary" />
            <span>The Future of Biomedical Engineering</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-foreground max-w-4xl leading-[1.1] mb-8 tracking-tight animate-fade-in [animation-delay:100ms]">
            Bridge the Gap Between <span className="text-primary italic">Expert Engineers</span> and <span className="text-primary italic">Hospitals</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 animate-fade-in [animation-delay:200ms]">
            MediTech Connect simplifies biomedical equipment maintenance. Quick requests, verified experts, and real-time tracking all in one place.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in [animation-delay:300ms]">
            <Button size="lg" onClick={handleStart} className="rounded-full px-10 h-14 text-lg bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
              Join as Professional <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-10 h-14 text-lg border-2 border-primary/20 hover:bg-primary/5 hover:border-primary/40">
              View Hospital Benefits
            </Button>
          </div>

          <div className="mt-20 relative animate-fade-in [animation-delay:400ms] w-full max-w-5xl">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl"></div>
            <div className="rounded-2xl border bg-white shadow-2xl p-4 overflow-hidden">
               <img 
                 src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2000&auto=format&fit=crop" 
                 alt="Biomedical laboratory" 
                 className="w-full h-auto rounded-xl shadow-inner aspect-[21/9] object-cover"
               />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 border-y bg-secondary/10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Verified Engineers', value: '500+' },
            { label: 'Partner Hospitals', value: '120+' },
            { label: 'Requests Resolved', value: '15,000+' },
            { label: 'Response Time', value: '< 2 Hours' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl font-bold text-primary mb-2 tracking-tight">{stat.value}</div>
              <div className="text-muted-foreground font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl font-bold mb-6 tracking-tight text-foreground">Comprehensive Solutions for Medical Equipment</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We provide the tools and connections needed to keep critical medical devices running at peak performance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={ShieldCheck} 
              title="Verified Experts" 
              description="Every engineer undergoes rigorous verification of certifications and professional experience."
              color="bg-primary"
            />
            <FeatureCard 
              icon={Clock} 
              title="Rapid Response" 
              description="Smart matching algorithms ensure the closest available expert responds to urgent hospital requests."
              color="bg-accent"
            />
            <FeatureCard 
              icon={BarChart3} 
              title="Equipment Lifecycle" 
              description="Detailed maintenance logs and analytics help hospitals manage their entire inventory effectively."
              color="bg-[#134E4A]"
            />
          </div>
        </div>
      </section>

      {/* Role-specific Sections */}
      <section id="hospitals" className="py-24 px-6 bg-secondary/20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border rounded-full text-primary font-semibold text-xs mb-6 uppercase tracking-wider">
              <Hospital className="w-3.5 h-3.5" />
              <span>For Hospitals</span>
            </div>
            <h2 className="text-4xl font-bold mb-8 tracking-tight text-foreground leading-[1.2]">Minimize Downtime, Maximize Patient Care</h2>
            <ul className="space-y-6">
              {[
                'Post service requests in seconds with urgent priorities.',
                'Access a network of multi-modality certified engineers.',
                'Manage equipment service history digitally and securely.',
                'Real-time status updates from request to resolution.'
              ].map((item, i) => (
                <li key={i} className="flex gap-4">
                  <div className="mt-1 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-muted-foreground font-medium">{item}</p>
                </li>
              ))}
            </ul>
            <Button onClick={handleStart} size="lg" className="mt-12 rounded-full px-8 bg-primary">Join as Hospital</Button>
          </div>
          <div className="order-1 lg:order-2 rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
            <img 
              src="https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2000&auto=format&fit=crop" 
              alt="Modern hospital facility" 
              className="w-full h-auto aspect-square lg:aspect-video object-cover"
            />
          </div>
        </div>
      </section>

      <section id="engineers" className="py-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
            <img 
              src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=2000&auto=format&fit=crop" 
              alt="Biomedical engineer working" 
              className="w-full h-auto aspect-square lg:aspect-video object-cover"
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border rounded-full text-accent font-semibold text-xs mb-6 uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-primary" />
              <span className="text-primary">For Engineers</span>
            </div>
            <h2 className="text-4xl font-bold mb-8 tracking-tight text-foreground leading-[1.2]">Grow Your Practice with Quality Clients</h2>
            <ul className="space-y-6">
              {[
                'Flexible scheduling—accept requests on your terms.',
                'Build a reputation with verified hospital reviews.',
                'Digital documentation tools for service reports.',
                'Secure and timely payments for your services.'
              ].map((item, i) => (
                <li key={i} className="flex gap-4">
                  <div className="mt-1 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-muted-foreground font-medium">{item}</p>
                </li>
              ))}
            </ul>
            <Button onClick={handleStart} size="lg" className="mt-12 rounded-full px-8 bg-primary">Become a Professional</Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto rounded-3xl bg-primary p-12 md:p-20 text-center relative overflow-hidden shadow-2xl shadow-primary/40">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
          
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 tracking-tight relative z-10">
            Ready to Revolutionize Medical Maintenance?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-12 max-w-2xl mx-auto relative z-10">
            Join hundreds of hospitals and engineers who are already improving the efficiency of healthcare facilities.
          </p>
          <div className="flex flex-wrap justify-center gap-4 relative z-10">
            <Button onClick={handleStart} size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-12 h-14 text-lg font-bold">
              Get Started Now
            </Button>
            <Button size="lg" variant="hero" className="border-white/30 text-white hover:bg-white/10 rounded-full px-12 h-14 text-lg">
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 bg-[#042F2E] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1.5 bg-primary rounded-lg">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-2xl tracking-tight">MediTech Connect</span>
            </div>
            <p className="text-primary-foreground/50 max-w-sm mb-8">
              Empowering healthcare facilities through expert biomedical engineering connections.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Platform</h4>
            <ul className="space-y-4 text-primary-foreground/60 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">How it Works</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition-colors">For Hospitals</a></li>
              <li><a href="#" className="hover:text-white transition-colors">For Engineers</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-primary-foreground/60 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-primary-foreground/40 text-sm">
          <p>© 2024 MediTech Connect. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-white transition-colors">Facebook</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
