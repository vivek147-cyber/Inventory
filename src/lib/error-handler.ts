// src/lib/error-handler.ts
import { Prisma } from '@prisma/client'
import { z } from 'zod'

export function handleActionError(err: unknown, defaultMessage = 'Something went wrong') {
  console.error('[Action Error]:', err)

  if (err instanceof z.ZodError) {
    return err.issues[0].message
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // https://www.prisma.io/docs/reference/api-reference/error-reference#error-codes
    switch (err.code) {
      case 'P2002': {
        const target = (err.meta?.target as string[]) || []
        if (target.includes('name')) {
          return 'This name is already in use.'
        }
        if (target.includes('email')) {
          return 'This email is already registered.'
        }
        return 'A record with this information already exists.'
      }
      case 'P2025':
        return 'The requested record was not found.'
      case 'P2003':
        return 'This operation cannot be completed due to related data.'
      default:
        return `Database error: ${err.code}`
    }
  }

  if (err instanceof Error) {
    return err.message
  }

  return defaultMessage
}
