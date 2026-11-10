import 'dotenv/config'

import { Server } from "socket.io";
import { createServer } from "http";
import { SetIO } from "@/utils/socket";
import prisma from "@/libs/db";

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

    socket.on('user-id', (id) => {
        console.log(`user id: ${id}`);
        socket.data.userId = id
    })

    socket.on('join-conversation', async (conversationId) => {

        if (!conversationId) return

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

        console.log(`Join-conversation: ${conversationId}`);
        await socket.join(`conversation:${conversationId}`)

    })

    socket.on('leave-conversation', async (conversationId) => {
        if (!conversationId) return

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

        console.log(`Leave-conversation: ${conversationId}`);
        await socket.leave(`conversation:${conversationId}`)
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

    socket.on('is:typing', async({ conversationId, typing }) => {
        if (!conversationId) return
        const userId = socket.data.userId

        const find = await prisma.user.findFirst(
            {
                where:{
                    id:userId
                },
                select:{
                    id:true,
                    username:true
                }
            }
        )        

        io.to(`conversation:${conversationId}`).emit('user-typing', {
            conversationId,
            find,
            typing
        })
    })

    socket.on('disconnect', () => {
        console.log(`user disconnected: ${socket.id}`);
    })
})

SetIO(io)

httpServer.listen(4000, () => {
    console.log(`socket server is running on port number 4000`);
})