import { checkrole } from "@/libs/auth/role-checking";
import { MessagerService } from "@/services/Backend/message.service";
import { AppError } from "@/utils/AppError";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ conversationid: string }> }) {
    try {
        await checkrole(request, ['ADMIN', 'USER'])

        const { conversationid } = await params

        const readMessage = await MessagerService.readMessage(
            request, conversationid
        )

        return Response.json(
            {
                message:"Successful read",
                readMessage
            },
            {
                status:200
            }
        )

    }
    catch (err) {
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