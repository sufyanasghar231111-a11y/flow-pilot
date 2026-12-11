import { createSlice } from "@reduxjs/toolkit"
import { chatNotificationReadThunk, chatNotificationThunk, getConversatioThunk, getMessageThunk, readMessageThunk, sendMessageThunk, singleConversationThunk } from "../thunks/chatThunk"
import { ReadRecord } from "@/components/userpagecomponent/userrightside/messenger/UserChat"

type ConversationMember = {
    id: string,
    joinedAt: string,
    user: {
        username: string,
        id: string,
        email: string
    }
}

type Message = {
    id: string,
    content: string,
    createdAt: string,
    sender: {
        id: string,
        username: string,
        pfp: string
    }
}

type ConversationType = {
    id: string,
    participantsType: string,
    conversationScope: string,
    project: {
        name: string,
        deadline: string,
        id: string
    },
    team: {
        id: string
    },
    updatedAt: string,
    createdAt: string,
    conversationMember: ConversationMember[],
    message: Message[]
}

type Receiver = {
    id: string
    username: string
    email: string
    pfp: string
}

type ReadMessage = {
    id: string,
    readAt: string
    user: {
        username: string,
        id: string,
    },
}

export type SenderType = {
    id: string,
    conversationId: string,
    content: string,
    sender: {
        id: string,
        username: string,
        email: string,
        pfp: string
    },
    createdAt: string,
    isPending?: boolean,
    messageRead: ReadMessage[]
}

type MessageType = {
    GetMessage: SenderType[]
    receiver: Receiver[]
}

export type NotificationType = {
    id: string,
    conversationId: string,
    createdAt: string,
    conversation: {
        participantsType: string,
        conversationScope: string,
        project: {
            name: string
        },
    }
    message: {
        sender: {
            username: string
        },
        content: true
    }
}

interface InitialState {
    getConversation: ConversationType[],
    conversationLoading: boolean,
    conversationError: null | string,
    SingleConversation: ConversationType | null,
    singleConversationLoading: boolean,
    singleConversationError: null | string,
    sendMessageLoading: boolean,
    sendMessageError: null | string,
    messageInput: string,
    getMessage: MessageType | null,
    getMessageLoading: boolean,
    getMessageError: null | string,
    messengerTab: string,
    readCount: ReadMessage[]
    readLoading: boolean,
    readError: null | string,
    getNotification: NotificationType[],
    notificalModal: boolean
}

const initialState: InitialState = {
    getConversation: [],
    conversationLoading: false,
    conversationError: null,
    SingleConversation: null,
    singleConversationError: null,
    singleConversationLoading: false,
    sendMessageLoading: false,
    sendMessageError: null,
    messageInput: '',
    getMessage: {
        GetMessage: [],
        receiver: []
    },
    getMessageLoading: false,
    getMessageError: null,
    messengerTab: 'All',
    readCount: [],
    readLoading: false,
    readError: null,
    getNotification: [],
    notificalModal: false
}

export const getConversationSlice = createSlice({
    name: "get-conversation",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getConversatioThunk.pending, (state) => {
                state.conversationLoading = true;
                state.conversationError = null
            })
            .addCase(getConversatioThunk.fulfilled, (state, action) => {
                state.conversationLoading = false;
                state.getConversation = action.payload
            })
            .addCase(getConversatioThunk.rejected, (state, action) => {
                state.conversationLoading = false;
                state.conversationError = action.error.message || 'Something Went Wrong'
            })
    }
})

export const singleConversationSlice = createSlice({
    name: "single-conversation",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(singleConversationThunk.pending, (state) => {
                state.singleConversationLoading = true;
                state.singleConversationError = null
            })
            .addCase(singleConversationThunk.fulfilled, (state, action) => {
                state.singleConversationLoading = false;
                state.SingleConversation = action.payload
            })
            .addCase(singleConversationThunk.rejected, (state, action) => {
                state.singleConversationLoading = false;
                state.singleConversationError = action.error.message || 'Something Went Wrong'
            })
    }
})

export const createMessage = createSlice({
    name: "create-message",
    initialState,
    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(sendMessageThunk.pending, (state) => {
                state.sendMessageLoading = true
                state.sendMessageError = null
            })
            .addCase(sendMessageThunk.fulfilled, (state) => {
                state.sendMessageLoading = false
            })
            .addCase(sendMessageThunk.rejected, (state, action) => {
                state.sendMessageLoading = false
                state.sendMessageError = action.error.message || 'something went wrong'
            })

    }
})

export const getMessage = createSlice({
    name: "get-message",
    initialState,
    reducers: {
        getMessages: (state, action) => {
            const exist = state.getMessage?.GetMessage.some(
                msg => msg.id === action.payload.id
            )

            if (!exist) {
                state.getMessage?.GetMessage.push(action.payload)
            }
        },
        receiveMessage: (state, action) => {

            const messages = state.getMessage?.GetMessage
            if (!messages) return
            const index = messages?.findIndex(
                msg => msg.id === action.payload.tempId
            )

            if (index !== -1) {
                messages[index] = action.payload
                return
            }

            const exist = messages.some(
                msg => msg.id === action.payload.id
            )

            if (!exist) {
                messages.push(action.payload)
            }

        },

        updateReadMessage: (state, action) => {
            const messages = state.getMessage?.GetMessage

            if (!messages) return

            const { readRecord } = action.payload

            readRecord.forEach((record: ReadRecord) => {

                const message = messages.find(msg => msg.id === record.messageId)

                if (!message) return

                message.messageRead ??= []

                const alreadyRead = message.messageRead.some(elem => elem.user.id === record.user.id)


                if (!alreadyRead) {
                    message.messageRead ??= []

                    message.messageRead.push({
                        id: record.id,
                        user: record.user,
                        readAt: record.readAt
                    })
                }

            })

        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getMessageThunk.pending, (state) => {
                state.getMessageLoading = true
                state.getMessageError = null
            })
            .addCase(getMessageThunk.fulfilled, (state, action) => {
                state.getMessageLoading = false;
                state.getMessage = action.payload
            })
            .addCase(getMessageThunk.rejected, (state, action) => {
                state.getMessageLoading = false
                state.getMessageError = action.error.message || 'something went wrong'
            })
            .addCase(sendMessageThunk.fulfilled, (state, action) => {
                const messages = state.getMessage?.GetMessage

                if (!messages) return

                const index = messages.findIndex(msg => msg.id === action.meta.arg.tempId)

                if (index !== -1) {
                    messages[index] = action.payload
                } else if (!messages.some(msg => msg.id === action.payload.id)) {
                    messages.push(action.payload)
                }
            })

    }
})

export const messageInputSlice = createSlice({
    name: "messageInput",
    initialState,
    reducers: {
        setMessageInput: (state, action) => {
            state.messageInput = action.payload
        }
    }
})

export const customMessengerTab = createSlice({
    name: "messenger-Tab",
    initialState,
    reducers: {
        setMessengerTab: (state, action) => {
            state.messengerTab = action.payload
        }
    }
})

export const readAllMessage = createSlice(
    {
        name: 'read-message',
        initialState,
        reducers: {},
        extraReducers: (builder) => {
            builder
                .addCase(readMessageThunk.pending, (state) => {
                    state.readLoading = true;
                    state.readError = null
                })
                .addCase(readMessageThunk.fulfilled, (state) => {
                    state.readLoading = false;
                })
                .addCase(readMessageThunk.rejected, (state, action) => {
                    state.readLoading = false;
                    state.readError = action.error.message || 'Something Went Wrong'
                })
        }
    }
)

export const chatNotification = createSlice(
    {
        name: 'chat-notification',
        initialState,
        reducers: {
            getChatNotification: (state, action) => {
                const exist = state.getNotification.some(notification => notification.id === action.payload.id)
                if (!exist) {
                    state.getNotification.push(action.payload)
                }
            }
        },
        extraReducers: (builder) => {
            builder
                .addCase(chatNotificationThunk.pending, (state) => {

                })
                .addCase(chatNotificationThunk.fulfilled, (state, action) => {
                    state.getNotification = action.payload
                })
                .addCase(chatNotificationThunk.rejected, (state, action) => {

                })
                .addCase(chatNotificationReadThunk.fulfilled, (state, action) => {
                    state.getNotification = state.getNotification.map((elem) => elem.conversationId === action.payload.id ?
                        {
                            ...elem, ...action.payload
                        } : elem
                    )
                })
        }
    }
)

export const notificationModal = createSlice(
    {
        name: "Notification-modal",
        initialState,
        reducers: {
            setNotificationModal: (state, action) => {
                state.notificalModal = action.payload
            }
        }
    }
)

export const notificalRead = createSlice(
    {
        name: "all-notification-read",
        initialState,
        reducers: {},
        extraReducers: (builder) => {
            builder
                .addCase(chatNotificationReadThunk.pending, () => {

                })
                .addCase(chatNotificationReadThunk.fulfilled, (state, action) => {
                    state.getNotification = state.getNotification.map((elem) => elem.conversationId === action.payload.id ?
                        {
                            ...elem, ...action.payload
                        } : elem
                    )
                })
                .addCase(chatNotificationReadThunk.rejected, () => {

                })
        }
    }
)

export const { setMessageInput } = messageInputSlice.actions
export const { receiveMessage, getMessages, updateReadMessage } = getMessage.actions
export const { setMessengerTab } = customMessengerTab.actions
export const { setNotificationModal } = notificationModal.actions
export const { getChatNotification } = chatNotification.actions
export const getConversationReducer = getConversationSlice.reducer
export const singleConversationReducer = singleConversationSlice.reducer
export const createMessageReducer = createMessage.reducer
export const getMessageReducer = getMessage.reducer
export const messageInputReducer = messageInputSlice.reducer
export const customMessengerReducer = customMessengerTab.reducer
export const chatNotificationReducer = chatNotification.reducer
export const notificationModalReducer = notificationModal.reducer