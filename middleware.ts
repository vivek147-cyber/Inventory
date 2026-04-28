// middleware.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isAuthPage = pathname.startsWith('/login')
  const isPublicApi = pathname.startsWith('/api/public')
  const isSuspendedPage = pathname.startsWith('/suspended')
  const isAdminRoute = pathname.startsWith('/admin')

  // 1. Basic Auth Redirect
  if (!user && !isAuthPage && !isPublicApi) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // 2. Shop Activity Check (Enforcement)
  if (user && !isAuthPage && !isPublicApi && !isSuspendedPage && !isAdminRoute) {
    // We use a separate admin client with Service Role to bypass RLS (BUG #2)
    // and check the actual shop status directly in the DB.
    const adminSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { cookies: { get: () => undefined, set: () => {}, remove: () => {} } }
    )

    // Optimization: Get Profile Role first to skip shop check for SUPER_ADMIN (BUG #15)
    const { data: profile } = await adminSupabase
      .from('Profile')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'SUPER_ADMIN') {
      return response
    }

    // Check Shop Status
    const { data: shop } = await adminSupabase
      .from('Shop')
      .select('isActive')
      .eq('profileId', user.id)
      .single()

    if (shop && shop.isActive === false) {
      return NextResponse.redirect(new URL('/suspended', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
