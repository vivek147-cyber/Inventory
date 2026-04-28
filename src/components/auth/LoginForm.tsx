'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Mail, Lock, Loader2 } from 'lucide-react'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
    } else {
      toast.success('Logged in successfully')
      router.refresh()
      router.push('/')
    }
  }

  return (
    <Card className="w-full max-w-sm border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl p-2">
      <CardHeader className="space-y-1 pb-6 pt-6">
        <CardTitle className="text-2xl font-bold text-[#1A1714]">Sign in</CardTitle>
        <CardDescription className="text-[#9B9590]">
          Enter your email and password to access your shop
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleLogin}>
        <CardContent className="space-y-6 pb-8">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-[#9B9590] ml-1">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9B9590]" />
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                className="pl-11 h-12 bg-[#F7F5F2] border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-[#E8660A] transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-[#9B9590] ml-1">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9B9590]" />
              <Input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                className="pl-11 h-12 bg-[#F7F5F2] border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-[#E8660A] transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <Button 
            type="submit" 
            className="w-full h-12 bg-[#E8660A] hover:bg-[#D45D09] text-white rounded-2xl font-bold shadow-lg shadow-[#E8660A]/20 transition-all active:scale-[0.98] disabled:opacity-70" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : 'Sign in'}
          </Button>
        </CardContent>
      </form>
    </Card>
  )
}

