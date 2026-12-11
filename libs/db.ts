
import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
    throw new Error("Db is not connected")
}

// const globalForPrisma = globalThis as unknown as {
//     primsa: PrismaClient | undefined
// }

const adapter = new PrismaNeon({
    connectionString,
    // max: 5,
    // connectionTimeoutMillis: 15000
})

const prisma = 
// globalForPrisma.primsa ??
 new PrismaClient({
    adapter
})

// if(process.env.NODE_ENV !== 'production'){
//     globalForPrisma.primsa = prisma
// }

export default prisma