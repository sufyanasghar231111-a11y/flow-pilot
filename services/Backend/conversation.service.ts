import { getAuthUser } from "@/libs/auth/auth";
import prisma from "@/libs/db";
import { NextRequest } from "next/server";

export class ConversationService {

    static async GetAllConversation(request: NextRequest) {
        const user = await getAuthUser(request)

        const getConversation = await prisma.conversation.findMany(
            {
                where: {
                    conversationMember: {
                        some: {
                            userId: user.userId
                        }
                    }
                },
                select: {
                    id: true,
                    participantsType: true,
                    conversationScope: true,
                    project: {
                        select: {
                            name: true,
                            deadline: true,
                            id: true,

                        }
                    },
                    team: {
                        select: {
                            id: true,
                        }
                    },
                    createdAt: true,
                    updatedAt: true,
                    conversationMember: {
                        select: {
                            id: true,
                            joinedAt: true,
                            user: {
                                select: {
                                    username: true,
                                    id: true,
                                    email: true
                                }
                            }
                        }
                    },
                    message: {
                        select: {
                            id: true,
                            content: true,
                            createdAt: true,
                            sender: {
                                select: {
                                    id: true,
                                    username: true,
                                    pfp: true
                                }
                            }
                        },
                        orderBy:{
                            createdAt:'desc'
                        }
                    },
                    
                },
                orderBy: {
                    createdAt: 'desc'
                }
            }
        )

        return getConversation
    }

    static async SingleConversation(request: NextRequest, conversationId: string) {
        const user = await getAuthUser(request)

        const getSingleConversation = await prisma.conversation.findUnique(
            {
                where: {
                    id: conversationId,
                    conversationMember: {
                        some: {
                            userId: user.userId
                        }
                    }
                },
                select: {
                    id: true,
                    participantsType: true,
                    conversationScope: true,
                    project: {
                        select: {
                            name: true,
                            deadline: true,
                            id: true,

                        }
                    },
                    team: {
                        select: {
                            id: true,
                        }
                    },
                    createdAt: true,
                    updatedAt: true,
                    conversationMember: {
                        select: {
                            id: true,
                            joinedAt: true,
                            user: {
                                select: {
                                    username: true,
                                    id: true,
                                    email: true
                                }
                            }
                        }
                    }
                },
            }
        )



        return getSingleConversation
    }

}