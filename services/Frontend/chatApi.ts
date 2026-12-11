import api from "@/libs/axios/axios"

export const allConversationApi = () => {
    return api.get('/conversations/get-conversation')
}

export const singleConversationApi = (conversationId: string) => {
    return api.get(`/conversations/single-conversation/${conversationId}`)
}

export const messageCreate = (conversationId: string, content: string) => {
    return api.post(`/message/create-message/${conversationId}`, { content })
}

export const getMessageApi = (conversationId: string) => {
    return api.get(`/message/get-message/${conversationId}`)
}

export const ReadMessagepi = (conversationId: string) => {
    return api.post(`/message/read-message/${conversationId}`)
}

export const chatNotificationApi = () => {
    return api.get(`/message/get-notification`)
}

export const markAllReadApi = (conversationId: string) => {
    return api.patch(`/message/read-notification/${conversationId}`)
}