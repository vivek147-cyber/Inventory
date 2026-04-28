'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { updateShop } from '@/app/actions/shop'
import { cn } from '@/lib/utils'
import { Loader2, AlertCircle } from 'lucide-react'

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ ownerName?: string; city?: string }>({})
  const [formData, setFormData] = useState({
    ownerName: '',
    city: '',
  })
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const router = useRouter()
  
  const presets = [
    { name: 'FMCG', emoji: '🛒' },
    { name: 'Beverages', emoji: '🥤' },
    { name: 'Personal Care', emoji: '🧴' },
    { name: 'Household', emoji: '🧹' },
    { name: 'Snacks', emoji: '🍿' },
    { name: 'Other', emoji: '📦' },
  ]

  const toggleCategory = (name: string) => {
    setSelectedCategories(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    )
  }

  const handleNextStep = () => {
    const newErrors: { ownerName?: string; city?: string } = {}
    if (!formData.ownerName.trim()) newErrors.ownerName = 'Owner name is required'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    
    setErrors({})
    setStep(2)
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      const categoriesToSave = presets
        .filter(p => selectedCategories.includes(p.name))
        .map(p => ({ name: p.name, emoji: p.emoji }))

      const result = await updateShop({
        ownerName: formData.ownerName,
        city: formData.city,
        categories: categoriesToSave
      })

      if (result.success) {
        toast.success('Onboarding complete!')
        router.push('/inventory') // Redirect to inventory directly
        router.refresh()
      } else {
        toast.error(result.error || 'Failed to complete onboarding')
      }
    } catch (err: any) {
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F2] p-4 font-sans">
      <Card className="w-full max-w-lg border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2rem] overflow-hidden">
        <div className="h-2 bg-[#E2DDD8]">
          <div 
            className="h-full bg-[#E8660A] transition-all duration-500 ease-out" 
            style={{ width: `${(step / 2) * 100}%` }}
          />
        </div>
        
        <CardHeader className="pt-8 px-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-black text-[#E8660A] uppercase tracking-[0.2em]">Step {step} of 2</span>
          </div>
          <CardTitle className="text-3xl font-black text-[#1A1714] leading-tight">
            {step === 1 ? 'Welcome to SupplyLink' : 'Setup your categories'}
          </CardTitle>
          <CardDescription className="text-[#6B6560] text-base">
            {step === 1 
              ? 'Tell us a bit more about your shop to get started.' 
              : 'Choose the types of products you sell.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="py-8 px-8">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="ownerName" className="text-xs font-bold uppercase tracking-wider text-[#9B9590] ml-1">Owner Name</Label>
                <div className="relative">
                  <Input 
                    id="ownerName" 
                    placeholder="e.g. Rahul Sharma" 
                    className={cn(
                      "h-14 bg-[#F7F5F2] border-2 border-transparent rounded-2xl focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-5 text-lg",
                      errors.ownerName && "border-red-500 bg-red-50/30"
                    )}
                    value={formData.ownerName}
                    onChange={(e) => {
                      setFormData({ ...formData, ownerName: e.target.value })
                      if (errors.ownerName) setErrors({ ...errors, ownerName: undefined })
                    }}
                  />
                  {errors.ownerName && (
                    <div className="flex items-center gap-1.5 mt-2 text-red-500 text-xs font-bold ml-1 animate-in fade-in slide-in-from-top-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.ownerName}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="city" className="text-xs font-bold uppercase tracking-wider text-[#9B9590] ml-1">City</Label>
                <div className="relative">
                  <Input 
                    id="city" 
                    placeholder="e.g. Jaipur" 
                    className={cn(
                      "h-14 bg-[#F7F5F2] border-2 border-transparent rounded-2xl focus-visible:ring-0 focus-visible:border-[#E8660A] transition-all px-5 text-lg",
                      errors.city && "border-red-500 bg-red-50/30"
                    )}
                    value={formData.city}
                    onChange={(e) => {
                      setFormData({ ...formData, city: e.target.value })
                      if (errors.city) setErrors({ ...errors, city: undefined })
                    }}
                  />
                  {errors.city && (
                    <div className="flex items-center gap-1.5 mt-2 text-red-500 text-xs font-bold ml-1 animate-in fade-in slide-in-from-top-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.city}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {presets.map((p) => {
                const isSelected = selectedCategories.includes(p.name)
                return (
                  <button
                    key={p.name}
                    className={cn(
                      "flex flex-col items-center justify-center p-6 border-2 rounded-3xl transition-all duration-300 group relative overflow-hidden",
                      isSelected 
                        ? "border-[#E8660A] bg-[#FDF0E8] scale-[1.02] shadow-lg shadow-[#E8660A]/10" 
                        : "border-transparent bg-[#F7F5F2] hover:border-[#E8660A]/30 hover:bg-white"
                    )}
                    onClick={() => toggleCategory(p.name)}
                  >
                    <span className={cn(
                      "text-4xl mb-3 transition-transform duration-300",
                      isSelected ? "scale-110" : "group-hover:scale-110"
                    )}>{p.emoji}</span>
                    <span className={cn(
                      "text-sm font-black uppercase tracking-wider",
                      isSelected ? "text-[#E8660A]" : "text-[#1A1714]"
                    )}>
                      {p.name}
                    </span>
                    {isSelected && (
                      <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#E8660A]" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </CardContent>

        <CardFooter className="p-8 pt-0 flex flex-col gap-4">
          <div className="flex gap-4 w-full">
            {step === 2 && (
              <Button 
                variant="ghost" 
                className="h-14 px-8 rounded-2xl font-bold text-[#6B6560] hover:bg-[#F7F5F2] transition-colors"
                onClick={() => setStep(1)} 
                disabled={loading}
              >
                Back
              </Button>
            )}
            <Button 
              className={cn(
                "h-14 rounded-2xl font-black text-lg shadow-xl transition-all active:scale-[0.98] flex-1",
                "bg-[#E8660A] hover:bg-[#D45D09] text-white shadow-[#E8660A]/20"
              )}
              onClick={() => step === 1 ? handleNextStep() : handleComplete()}
              disabled={loading || (step === 1 && (!formData.ownerName.trim() || !formData.city.trim()))}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (step === 1 ? 'Next Step' : 'Launch Dashboard')}
            </Button>
          </div>
          <p className="text-center text-[10px] text-[#9B9590] font-medium uppercase tracking-[0.1em]">
            SupplyLink Premium Onboarding
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
