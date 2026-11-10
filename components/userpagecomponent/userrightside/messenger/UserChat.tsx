import { Names } from "@/components/nameComponent/Names"
import { useAuth } from "@/contexts/authContext/AuthContext"
import { useAppDispatch, useAppSelector } from "@/hooks/reduxhooks"
import socket from "@/socket/socket"
import { updateReadMessage } from "@/store/slices/ChatSlice"
import { getMessageThunk, readMessageThunk } from "@/store/thunks/chatThunk"
import { supabasePublicUrl } from "@/utils/supabasePublicUrl"
import { TimeInHour } from "@/utils/TimeAgo"
import { RiCheckDoubleLine, RiMoreLine } from "@remixicon/react"
import { useEffect, useRef, useState } from "react"

export type ReadRecord = {
    id: string,
    messageId: string,
    readAt: string,
    user: {
        id: string,
        email: string,
        username: string
    }
}

type UserType = {
    id: string,
    username: string
}

export default function UserChat() {
    const { getMessage } = useAppSelector((state) => state.getMessage)
    const { user } = useAuth()
    const { SingleConversation } = useAppSelector((state) => state.singleConversation)
    const [typing, setTyping] = useState(false)
    const member = SingleConversation?.conversationMember.length
    const { messageInput } = useAppSelector((state) => state.messageInput)
    const [typingUser, setTypingUser] = useState<string | null>(null)

    const totalMember = (member ?? 0) - 1

    const scrollRef = useRef<HTMLDivElement>(null)
    const dispatch = useAppDispatch()

    useEffect(() => {
        scrollRef.current?.scrollTo({
            top: scrollRef.current.scrollHeight
        })
    }, [getMessage, typing])

    const messageCount = getMessage?.GetMessage.length ?? 0

    useEffect(() => {
        const conversationId = SingleConversation?.id
        if (!conversationId) return

        let cancelled = false

        dispatch(readMessageThunk(conversationId)).unwrap().then(() => {
            if (!cancelled) {
                socket.emit('is:read', {
                    conversationId: conversationId
                })

            }
        })
            .catch((err) => {
                console.log("failed to mark message as read", err)
            })

        return () => {
            cancelled = true
        }

    }, [SingleConversation?.id, messageCount, dispatch])


    useEffect(() => {
        const conversationId = SingleConversation?.id
        if (!conversationId) return
        function handleConversation({ updatedConversationId, readRecord }: {
            updatedConversationId: string, readRecord: ReadRecord[]
        }) {
            if (updatedConversationId !== conversationId) return
            dispatch(updateReadMessage({ readRecord }))

            // console.log('record', readRecord);
        }

        socket.on('user-read', handleConversation)

        return () => {
            socket.off('user-read', handleConversation)
        }
    }, [SingleConversation?.id, dispatch])

    useEffect(() => {
        const conversationId = SingleConversation?.id
        if (!conversationId) return

        if (!messageInput.trim()) {
            socket.emit('is:typing', {
                conversationId,
                typing: false
            })

            return
        }

        socket.emit('is:typing', {
            conversationId,
            typing: true
        })

        const stopShowing = setTimeout(() => {
            socket.emit('is:typing', {
                conversationId,
                typing: false
            })
        }, 2000)

        return () => {
            clearTimeout(stopShowing)
        }

    }, [SingleConversation?.id, messageInput])

    useEffect(() => {
        function handleTypingIndicator({ conversationId, find, typing }: { conversationId: string, find: UserType, typing: boolean }) {
            if (!conversationId ) return
            if (find.id === user?.id) return
            setTyping(typing)
            setTypingUser(find.username)
        }

        socket.on('user-typing', handleTypingIndicator)


        return () => {
            socket.off('user-typing', handleTypingIndicator)
        }
    }, [user?.id])



    return (
        <div ref={scrollRef} className=" flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar">
            <div className="w-full h-full">
                <div className="px-4 py-2 flex flex-col">
                    {
                        getMessage?.GetMessage.map((elem, index) => {
                            const firstMessage = index === 0 || getMessage.GetMessage[index - 1].sender.id !== elem.sender.id
                            const isReadByAll = (elem.messageRead?.length ?? 0) === totalMember


                            return <div key={elem.id} className="">
                                {
                                    elem.sender.id === user?.id ? (
                                        <div className="flex w-full justify-end">
                                            <div className="flex max-w-[80%] items-end gap-2 group">

                                                <div className="max-w-[280px] rounded-2xl rounded-tr-sm bg-blue-500/20 px-3 py-2.5 text-gray-200">
                                                    <div className="flex items-center justify-between ">
                                                        <p className="break-words whitespace-pre-wrap text-sm leading-5">
                                                            {elem.content}
                                                        </p>
                                                        <RiMoreLine className="hidden group-hover:flex rotate-90 w-4 h-4 cursor-pointer " />
                                                    </div>

                                                    <div className=" flex items-center justify-end gap-1 pt-0.5 text-[10px] text-gray-400">
                                                        <span><TimeInHour time={elem.createdAt} timeZone={user?.timeZone ?? 'Asia/Karachi'} /></span>
                                                        <RiCheckDoubleLine className={`h-4 w-4 ${isReadByAll ? 'text-blue-400' : 'text-gray-500'}`} />
                                                    </div>
                                                </div>
                                                < div className={`mb-7 h-9 w-9 shrink-0 overflow-hidden rounded-full   ${firstMessage && 'border-gray-700 bg-gray-800 border'} `}>
                                                    {
                                                        firstMessage && (

                                                            elem.sender.pfp ? (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img
                                                                    src={supabasePublicUrl(elem.sender.pfp)}
                                                                    className="h-full w-full object-cover"
                                                                    alt="User-img"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                                                                    <Names userName={elem.sender.username} />
                                                                </div>
                                                            )
                                                        )

                                                    }

                                                </div>
                                                <div>
                                                    {elem.messageRead?.map((elem) => {
                                                        return <div key={elem?.id}>
                                                            {elem?.user?.username}
                                                        </div>
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex w-full justify-start">
                                            <div className="flex max-w-[80%] items-end gap-2">
                                                <div className={`mb-7 h-9 w-9 shrink-0 overflow-hidden rounded-full ${firstMessage && 'border-gray-700 bg-gray-800 border'} `}>
                                                    {
                                                        firstMessage && (
                                                            elem.sender.pfp ? (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img
                                                                    src={supabasePublicUrl(elem.sender.pfp)}
                                                                    className="h-full w-full object-cover"
                                                                    alt="User-img"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                                                                    <Names userName={elem.sender.username} />
                                                                </div>
                                                            )
                                                        )
                                                    }

                                                </div>
                                                <div className="flex flex-col">
                                                    {
                                                        firstMessage && (
                                                            <h1 className="text-xs text-blue-500 pb-0.5">{elem.sender.username}</h1>
                                                        )
                                                    }
                                                    <div className="max-w-[280px] rounded-2xl rounded-tl-sm bg-blue-500/20 px-3 py-2.5 text-gray-200">

                                                        <p className="break-words whitespace-pre-wrap text-sm leading-5">
                                                            {elem.content}
                                                        </p>

                                                        <div className=" flex items-center justify-end gap-1 text-[10px] text-gray-400">
                                                            <span className="px-2"><TimeInHour time={elem.createdAt} timeZone={user?.timeZone ?? 'Asia/Karachi'} /></span>

                                                        </div>

                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    )
                                }
                            </div>
                        })
                    }

                    {
                        typing && (
                            <div className="flex items-center gap-2 px-3 pt-3 pb-2 text-xs text-gray-400">
                                <div className="flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:150ms]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:300ms]" />
                                </div>
                                <span>{typingUser} is typing...</span>
                            </div>
                        )
                    }

                </div>
            </div>
        </div >
    )
}