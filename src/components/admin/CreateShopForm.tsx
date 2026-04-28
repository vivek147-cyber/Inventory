'use client'

import { useState } from 'react'
import { createShopOwner } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { toast } from 'sonner'

export default function CreateShopForm() {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const shopName = formData.get('shopName') as string

    try {
      await createShopOwner({ email, password, shopName })
      toast.success('Shop owner created successfully')
      e.currentTarget.reset()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Shop</CardTitle>
        <CardDescription>Setup a new shop owner account. They can login with these credentials.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shopName">Shop Name</Label>
            <Input id="shopName" name="shopName" placeholder="e.g. Rahul Kirana Store" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Owner Email</Label>
            <Input id="email" name="email" type="email" placeholder="owner@example.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Initial Password</Label>
            <Input id="password" name="password" type="password" required />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full bg-[#E8660A] hover:bg-[#D45D09]" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
