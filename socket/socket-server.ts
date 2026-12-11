import 'dotenv/config'

import { Server } from "socket.io";
import { createServer } from "http";
import { SetIO } from "@/utils/socket";
import prisma from "@/libs/db";
import redis from '@/libs/redis';

const httpServer = createServer(async (req, res) => {

    if (req.method === 'POST' && req.url === '/internal/broadcast') {
        try {

            let body = ""
            for await (const chunk of req) {
                body += chunk
            }

            const { conversationId, message } = JSON.parse(body)

            io.to(`conversation:${conversationId}`)
                .emit('receive:message', message)

            res.writeHead(200, {
                "Content-Type": 'application/json'
            })

            res.end(JSON.stringify({ success: true }))
        }
        catch (err) {
            console.log(err);
            res.writeHead(500)
            res.end('Internal Server Error')
        }
        return
    }

    if (req.method === 'POST' && req.url === '/internal/notification') {
        try {
            let body = ""

            for await (const chunk of req) {
                body += chunk
            }

            const { notification, receiverId } = JSON.parse(body)

            console.log("Receiver:", receiverId);

            if (!notification || !receiverId) {
                res.writeHead(500, {
                    "Content-Type": "application/json"
                })

                res.end(JSON.stringify({
                    success: false,
                    message: 'Notification and receiverId are required'
                }));

                return
            }

            const room = receiverId.map((id: string) => `user:${id}`)

            io.to(room).emit('receive:notification', JSON.stringify(notification))

            res.writeHead(200, {
                "Content-Type": "application/json"
            })

            res.end(JSON.stringify({ success: true }))

        }
        catch (err) {
            console.log(err);
            res.writeHead(500)
            res.end('Internal Server Error')

        }

        return
    }

    res.writeHead(404)
    res.end("Not Found")
})


const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true
    }
})

io.on('connection', (socket) => {
    console.log(`user connected: ${socket.id}`);

    const joinedConversations = new Set<string>()

    socket.on('user-id', (id, ack?: (ok: boolean) => void) => {
        console.log(`user id: ${id}`);

        if (!id) {
            ack?.(false)
            return
        }
        socket.data.userId = id

        socket.join(`user:${id}`)
        ack?.(true)
    })

    socket.on('join-conversation', async (conversationId) => {
        const userId = socket.data.userId

        if (!conversationId || !userId) return

        const findMember = await prisma.conversationMember.findFirst(
            {
                where: {
                    conversationId: conversationId,
                    userId: socket.data.userId
                }
            }
        )

        if (!findMember) {
            return
        }

        if (!userId) {
            console.log("Missing authenticated user ID");
            return;
        }

        await redis.sadd(
            `conversation:${conversationId}:user:${userId}:socket`,
            socket.id
        )

        await redis.sadd(
            `conversation:${conversationId}:active`,
            userId
        )

        console.log(`Join-conversation: ${conversationId}`);
        await socket.join(`conversation:${conversationId}`)

        console.log("JOIN DEBUG:", {
            userId,
            socketId: socket.id,
            conversationId,
            activeUsers: await redis.smembers(
                `conversation:${conversationId}:active`
            )
        });

        joinedConversations.add(conversationId)
    })

    socket.on('leave-conversation', async (conversationId) => {
        const userId = socket.data.userId
        if (!conversationId || !userId) return

        const findMember = await prisma.conversationMember.findFirst(
            {
                where: {
                    conversationId: conversationId,
                    userId: socket.data.userId
                }
            }
        )

        if (!findMember) {
            return
        }

        const socketKey = `conversation:${conversationId}:user:${userId}:socket`

        await redis.srem(
            socketKey,
            socket.id
        )

        console.log(`Leave-conversation: ${conversationId}`);
        await socket.leave(`conversation:${conversationId}`)

        console.log("LEAVE DEBUG:", {
            userId,
            socketId: socket.id,
            conversationId
        });

        joinedConversations.delete(conversationId)

        const remainingSocket = await redis.scard(`conversation:${conversationId}:user:${userId}:socket`)

        if (remainingSocket === 0) {
            await redis.srem(`conversation:${conversationId}:active`, userId)
            await redis.del(socketKey)
        }
    })

    socket.on('is:read', async ({ conversationId }) => {

        if (!conversationId) return

        const readerId = socket.data.userId

        const readRecord = await prisma.messageRead.findMany(
            {
                where: {
                    userId: readerId,
                    message: {
                        conversationId: conversationId
                    }
                },
                select: {
                    id: true,
                    messageId: true,
                    readAt: true,
                    user: {
                        select: {
                            id: true,
                            email: true,
                            username: true
                        }
                    }
                }
            }
        )

        const room = `conversation:${conversationId}`
        console.log(conversationId);

        io.to(room).emit('user-read', { updatedConversationId: conversationId, readRecord })
    })

    socket.on('is:typing', async ({ conversationId, typing }) => {
        if (!conversationId) return
        const userId = socket.data.userId

        const find = await prisma.user.findFirst(
            {
                where: {
                    id: userId
                },
                select: {
                    id: true,
                    username: true
                }
            }
        )

        io.to(`conversation:${conversationId}`).emit('user-typing', {
            conversationId,
            find,
            typing
        })
    })

    socket.on('logout', async (callback) => {

        const userId = socket.data.userId

        if (!userId) return callback?.({ success: false })

        for (const conversationId of joinedConversations) {

            const socketKey = `conversation:${conversationId}:user:${userId}:socket`

            await redis.srem(socketKey, socket.id)

            const remainingSocket = await redis.scard(socketKey)
            if (remainingSocket === 0) {
                await redis.srem(`conversation:${conversationId}:active`, userId)
                await redis.del(socketKey)
            }

            await socket.leave(`conversation:${conversationId}`)

        }

        joinedConversations.clear()

        await socket.leave(`user:${userId}`)

        callback({ success: true })
    })

    socket.on('disconnect', async () => {

        const userId = socket.data.userId

        for (const conversationId of joinedConversations) {

            const socketKey = `conversation:${conversationId}:user:${userId}:socket`

            await redis.srem(socketKey, socket.id)

            const remainingSocket = await redis.scard(socketKey)
            console.log("Remaining sockets:", remainingSocket);
            if (remainingSocket === 0) {
                await redis.srem(`conversation:${conversationId}:active`, userId)
                await redis.del(socketKey)
            }
        }
        console.log("User ID:", socket.data.userId);
        console.log(`user disconnected: ${socket.id}`);
    })
})

SetIO(io)

httpServer.listen(4000, () => {
    console.log(`socket server is running on port number 4000`);
})