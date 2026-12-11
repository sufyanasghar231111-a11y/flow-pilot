import { checkrole } from "@/libs/auth/role-checking";
import { MessagerService } from "@/services/Backend/message.service";
import { AppError } from "@/utils/AppError";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    try {
        await checkrole(request, ['ADMIN', 'USER'])

        const getNotification = await MessagerService.getNotification(request)

        return Response.json(
            {
                message: "Successful get",
                getNotification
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