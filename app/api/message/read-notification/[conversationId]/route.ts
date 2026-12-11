import { checkrole } from "@/libs/auth/role-checking";
import { MessagerService } from "@/services/Backend/message.service";
import { AppError } from "@/utils/AppError";
import { NextRequest } from "next/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ conversationId: string }> }) {
    try {
        await checkrole(request, ['ADMIN', 'USER'])

        const { conversationId } = await params
        const readNotification = await MessagerService.readNotification(request, conversationId)

        return Response.json(
            {
                message: "Successful get",
                readNotification
            },
            {
                status: 200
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