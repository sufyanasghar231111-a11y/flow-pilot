
export type NotificationType = {
    id:string,
    senderId:string,
    conversationId:true,
    sender:{
        username:string
    },
    message:{
        content:string
    }
}