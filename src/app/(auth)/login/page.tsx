// src/app/(auth)/login/page.tsx
import LoginForm from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5F2] p-4 font-sans">
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-[#E8660A] text-white text-3xl font-black shadow-xl shadow-[#E8660A]/20">
          SL
        </div>
        <h1 className="text-4xl font-black tracking-tight text-[#1A1714]">SupplyLink</h1>
        <p className="mt-2 text-lg font-medium text-[#6B6560]">Apni dukan, apna control</p>
      </div>
      
      <div className="w-full flex justify-center animate-in fade-in zoom-in duration-500">
        <LoginForm />
      </div>
      
      <div className="mt-12 flex flex-col items-center gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B9590]">
          Restricted Portal
        </p>
        <div className="h-1 w-1 rounded-full bg-[#E2DDD8]"></div>
        <p className="text-[10px] text-[#9B9590] max-w-[200px] text-center leading-relaxed">
          Authorized shop owners only. Account creation is managed by administrators.
        </p>
      </div>
    </div>
  )
}
