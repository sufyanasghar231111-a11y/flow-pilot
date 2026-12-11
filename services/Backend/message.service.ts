import { getAuthUser } from "@/libs/auth/auth";
import prisma from "@/libs/db";
import redis from "@/libs/redis";
import { AppError } from "@/utils/AppError";
import { NextRequest } from "next/server";

export class MessagerService {

    static async CreateMessage(request: NextRequest, conversationid: string, content: string) {
        const user = await getAuthUser(request)

        const findConversation = await prisma.conversation.findUnique(
            {
                where: {
                    id: conversationid
                },
                include: {
                    conversationMember: true
                }
            }
        )

        if (!findConversation) {
            throw new AppError('Conversation is not exist', 404)
        }


        const receiver = await prisma.conversationMember.findMany({
            where: {
                conversationId: conversationid,
                userId: {
                    not: user.userId
                }
            }
        })

        const createMessage = await prisma.message.create(
            {
                data: {
                    content,
                    conversationId: conversationid,
                    senderId: user.userId
                },
                select: {
                    content: true,
                    id: true,
                    conversationId: true,
                    sender: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            pfp: true
                        }
                    },
                    createdAt: true
                }
            }
        )

        await fetch("http://localhost:4000/internal/broadcast", {
            method: 'POST',
            headers: {
                "Content-Type": 'application/json'
            },
            body: JSON.stringify({
                conversationId: conversationid,
                message: createMessage
            })
        })

        const activeUser = await redis.smembers(
            `conversation:${findConversation.id}:active`
        )

        const activeSetUser = new Set(activeUser.filter(Boolean))

        const notInConversation = receiver.filter((elem) => !activeSetUser.has(elem.userId))

        if (notInConversation.length > 0) {

            const notification = await prisma.chatNotification.create(
                {
                    data: {
                        senderId: user.userId,
                        conversationId: findConversation.id,
                        messageId: createMessage.id,
                        notification: {
                            create: notInConversation.map((elem) => ({
                                receiverId: elem.userId
                            }))
                        }
                    },
                    include: {
                        conversation: {
                            select: {
                                id: true,
                                participantsType: true,
                                conversationScope: true,
                                project: {
                                    select: {
                                        name: true,
                                    }
                                },
                                team: {
                                    select: {
                                        id: true,
                                    }
                                },
                            }
                        },
                        message: {
                            select: {
                                id: true,
                                sender: {
                                    select: {
                                        username: true,
                                    }
                                },
                                content: true,
                                createdAt: true,
                            }
                        },
                        notification: {
                            select: {
                                isRead: true,
                            }
                        }
                    }

                }
            )

            console.log(notification);


            await fetch('http://localhost:4000/internal/notification', {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    notification,
                    receiverId: notInConversation.map(elem => elem.userId)
                })
            })
        }

        return {
            createMessage,
            receiver
        }

    }

    static async GetMessage(request: NextRequest, conversationid: string) {
        const user = await getAuthUser(request)

        const find = await prisma.conversation.findUnique(
            {
                where: {
                    id: conversationid
                }
            }
        )

        if (!find) {
            throw new Error('Conversation is not found')
        }

        const conversationMember = await prisma.conversationMember.findFirst(
            {
                where: {
                    conversationId: conversationid,
                    userId: user.userId
                }
            }
        )

        if (!conversationMember) {
            throw new AppError('User not conversation member', 403)
        }


        const receiver = await prisma.conversationMember.findMany(
            {
                where: {
                    conversationId: conversationid,
                    userId: {
                        not: user.userId
                    }
                },
                select: {
                    id: true,
                    conversationId: true,
                    user: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            pfp: true
                        }
                    }
                }

            }
        )

        const GetMessage = await prisma.message.findMany(
            {
                where: {
                    conversationId: conversationid
                },
                select: {
                    content: true,
                    conversationId: true,
                    id: true,
                    sender: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            pfp: true
                        }
                    },
                    createdAt: true,
                    messageRead: {
                        select: {
                            user: {
                                select: {
                                    username: true,
                                    id: true,
                                }
                            },
                            id: true,
                            readAt: true
                        }
                    }
                },
                orderBy: {
                    createdAt: 'asc'
                }
            }
        )

        return { GetMessage, receiver: receiver.map(member => member.user) }
    }

    static async readMessage(request: NextRequest, conversationid: string) {
        const user = await getAuthUser(request)

        const findUser = await prisma.user.findUnique(
            {
                where: {
                    id: user.userId
                }
            }
        )

        if (!findUser) {
            throw new AppError('User is not found', 404)
        }

        const conversation = await prisma.conversation.findFirst(
            {
                where: {
                    id: conversationid,
                    conversationMember: {
                        some: {
                            userId: user.userId
                        }
                    }
                },
                include: {
                    message: {
                        where: {
                            senderId: {
                                not: user.userId
                            }
                        }
                    }
                }
            }
        )

        if (!conversation) {
            throw new Error("conversation is not found")
        }

        const readMessage = await prisma.messageRead.createMany(
            {
                data: conversation.message.map((message) => ({
                    messageId: message.id,
                    userId: user.userId
                })),
                skipDuplicates: true
            }
        )

        return readMessage
    }

    static async getNotification(request: NextRequest) {
        const user = await getAuthUser(request)

        const getNotification = await prisma.chatNotification.findMany(
            {
                where: {
                    senderId: {
                        not: user.userId
                    },
                    notification: {
                        some: {
                            receiverId: user.userId,
                            isRead: false
                        },
                    },

                },
                orderBy: {
                    createdAt: 'desc'
                },
                include: {
                    conversation: {
                        select: {
                            id: true,
                            participantsType: true,
                            conversationScope: true,
                            project: {
                                select: {
                                    name: true,
                                }
                            },
                            team: {
                                select: {
                                    id: true,
                                }
                            },
                        }
                    },
                    message: {
                        select: {
                            id: true,
                            sender: {
                                select: {
                                    username: true,
                                }
                            },
                            content: true,
                            createdAt: true,
                        }
                    },
                    notification: {
                        select: {
                            isRead: true,
                        }
                    }
                }
            }
        )

        return getNotification
    }

    static async readNotification(request: NextRequest, conversationId: string) {
        const user = await getAuthUser(request)

        const readNotification = await prisma.notificationReceiver.updateMany(
            {
                where: {
                    receiverId: user.userId,
                    isRead: false,
                    notification: {
                        conversationId
                    }
                },
                data: {
                    isRead: true
                }
            }
        )

        return readNotification
    }

}