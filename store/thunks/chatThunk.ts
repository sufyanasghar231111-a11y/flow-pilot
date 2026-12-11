import { allConversationApi, chatNotificationApi, getMessageApi, markAllReadApi, messageCreate, ReadMessagepi, singleConversationApi } from "@/services/Frontend/chatApi";
import { createAsyncThunk } from "@reduxjs/toolkit";


export const getConversatioThunk = createAsyncThunk(
    '/api/conversations/get-conversation',
    async () => {
        const res = await allConversationApi()

        return res.data.getConversation
    }
)

export const singleConversationThunk = createAsyncThunk(
    '/conversations/single-conversation',
    async (conversationId: string) => {
        const res = await singleConversationApi(conversationId)

        return res.data.SingleConversation
    }
)

export const sendMessageThunk = createAsyncThunk(
    '/message/send-message',
    async ({ conversationId, message, tempId }: { conversationId: string, message: string, tempId: string }) => {
        const res = await messageCreate(conversationId, message)

        return {
            ...res.data.createMessage,
            tempId
        }
    }
)

export const getMessageThunk = createAsyncThunk(
    '/message/get-message',
    async (conversationId: string) => {
        const res = await getMessageApi(conversationId)

        return res.data
    }
)

export const readMessageThunk = createAsyncThunk(
    'message/read-message',
    async (conversationid: string) => {
        const res = await ReadMessagepi(conversationid)
        return res.data.readMessage
    }
)

export const chatNotificationThunk = createAsyncThunk(
    '/message/chat-notification',
    async () => {
        const res = await chatNotificationApi()
        return res.data.getNotification
    }
)

export const chatNotificationReadThunk = createAsyncThunk(
    '/message/read-chat-notification',
    async (conversationid: string) => {
        const res = await markAllReadApi(conversationid)
        return res.data.readNotification
    }
)