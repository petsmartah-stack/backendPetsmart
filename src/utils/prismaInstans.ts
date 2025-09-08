import { PrismaClient } from '@prisma/client'

class PrismaService {
  private static instance: PrismaClient | null = null

  public static getInstance(): PrismaClient {
    if (!PrismaService.instance) {
      PrismaService.instance = new PrismaClient({
        log: ['error', 'warn'],
        datasources: {
          db: {
            url: process.env.DATABASE_URL,
          },
        },
      })
    }
    return PrismaService.instance
  }

  public static async disconnect(): Promise<void> {
    if (PrismaService.instance) {
      await PrismaService.instance.$disconnect()
      PrismaService.instance = null
    }
  }
}

const prisma = PrismaService.getInstance()

export default prisma
export { PrismaService }