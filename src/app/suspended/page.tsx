// src/app/suspended/page.tsx
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

async function LogoutButton() {
  return (
    <form action={async () => {
      'use server'
      const supabase = await createClient()
      await supabase.auth.signOut()
    }}>
      <Button type="submit" className="w-full bg-[#E8660A] hover:bg-[#D45D09]">
        Logout
      </Button>
    </form>
  )
}

export default async function SuspendedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F2] p-4">
      <Card className="w-full max-w-md border-red-200">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-[#1A1714]">Account Suspended</CardTitle>
          <CardDescription>
            Your shop access has been temporarily suspended by an administrator.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-[#6B6560]">
            This usually happens due to billing issues, policy violations, or requested maintenance.
          </p>
          <div className="p-4 bg-gray-50 rounded-lg text-sm text-left">
            <span className="font-semibold text-[#1A1714]">Next Steps:</span>
            <ul className="list-disc list-inside mt-2 text-[#6B6560] space-y-1">
              <li>Check your registered email for more details</li>
              <li>Contact support@supplylink.com</li>
              <li>Contact your account representative</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          {user && <LogoutButton />}
          <Link href="/" className="w-full">
            <Button variant="outline" className="w-full">
              Return Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
