import { checkrole } from "@/libs/auth/role-checking";
import { ConversationService } from "@/services/Backend/conversation.service";
import { AppError } from "@/utils/AppError";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ conversationid: string }> }) {
    try {

        await checkrole(request, ['ADMIN','USER'])

        const { conversationid } = await params

        const SingleConversation = await ConversationService.SingleConversation(request, conversationid)

        return Response.json(
            {
                message:'Successfull get',
                SingleConversation
            },
            {
                status:200
            }
        )

    } catch (err) {
        const message = err instanceof Error ? err.message : "Something Went Wrong"
        const status = err instanceof AppError ? err.statusCode : 500

        return Response.json(
            {
                message
            },
            {
                status
            }
        )
    }
}