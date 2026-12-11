"use client"
import { useAuth, useLogin } from "@/contexts/authContext/AuthContext"
import { useAppDispatch, useAppSelector } from "@/hooks/reduxhooks"
import socket from "@/socket/socket"
import { getMessages, receiveMessage, SenderType, setMessageInput } from "@/store/slices/ChatSlice"
import { getMessageThunk, sendMessageThunk, singleConversationThunk } from "@/store/thunks/chatThunk"
import { useParams } from "next/navigation"
import { useEffect } from "react"
import UserChat from "./UserChat"
import { RiAttachment2, RiEmotionNormalLine, RiFolderOpenFill, RiMoreLine, RiSearchLine, RiSendPlaneFill, RiTeamFill } from "@remixicon/react"

export default function SingleConversation() {
    const { id } = useParams()
    const dispatch = useAppDispatch()
    const { user } = useAuth()
    const { authReady } = useLogin()
    useEffect(() => {
        if (!authReady || user?.role !== 'USER') return
        dispatch(singleConversationThunk(String(id)))
        dispatch(getMessageThunk(String(id)))
    }, [authReady, dispatch, id, user?.role])
    const { SingleConversation } = useAppSelector((state) => state.singleConversation)
    const { messageInput } = useAppSelector((state) => state.messageInput)

    useEffect(() => {

        if (!id || user?.role !== 'USER') return

        const conversationId = String(id)

        const join = () => {
            socket.emit("user-id", user?.id, (ok: boolean) => {
                if (ok) socket.emit('join-conversation', conversationId)
            })
        }

        socket.on('connect', join)

        if (socket.connected) {
            join()
        }

        return () => {
            socket.off('connect', join)
            if (socket.connected) {
                socket.emit("leave-conversation", conversationId)
            }
        }
    }, [id, user?.id, user?.role])

    useEffect(() => {
        if (!id || user?.role !== 'USER') return

        function handleMessage(message: SenderType) {
            if (message.sender.id === user?.id) return
            console.log('Socket received:', message)
            dispatch(receiveMessage(message))
        }

        socket.on('receive:message', handleMessage)

        return () => {
            socket.off('receive:message', handleMessage)
        }
    }, [dispatch, id, user?.id, user?.role])

    function handleForm(e: { preventDefault: () => void }) {
        e.preventDefault()

        if (!messageInput.trim()) return

        const tempId = crypto.randomUUID()

        dispatch(getMessages({
            id: tempId,
            content: messageInput,
            sender: {
                id: user!.id,
                username: user!.username,
                email: user!.email,
                pfp: user!.pfp
            },
            conversationId: String(SingleConversation?.id),
            createdAt: new Date().toISOString(),
            isPending: true,
            tempId: tempId
        }))

        dispatch(sendMessageThunk({ conversationId: String(SingleConversation?.id), message: messageInput, tempId }))
        dispatch(setMessageInput(''))
    }

    return (
        <div className=" flex flex-col w-full h-full min-h-0 overflow-hidden">

            <div className="h-16 shrink-0 border-b border-[#252938] px-4">
                <div className="flex h-full w-full items-center justify-between">

                    <div className="flex min-w-0 items-center gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#353B4D] bg-[#252938] text-gray-200">
                            {SingleConversation?.conversationScope === "PROJECT" && (
                                <RiFolderOpenFill size={19} />
                            )}

                            {SingleConversation?.conversationScope === "TEAM" && (
                                <RiTeamFill size={20} />
                            )}

                            {SingleConversation?.conversationScope === "PERSONAL" && (
                                <span className="text-sm font-semibold">S</span>
                            )}
                        </div>

                        <div className="min-w-0">
                            <h1 className="truncate text-sm font-semibold text-gray-100">
                                {SingleConversation?.conversationScope === "PROJECT" &&
                                    SingleConversation.project.name}

                                {SingleConversation?.conversationScope === "TEAM" &&
                                    "Team"}

                                {SingleConversation?.conversationScope === "PERSONAL" &&
                                    "Sufyan"}
                            </h1>

                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                                {(SingleConversation?.conversationScope === "PROJECT" ||
                                    SingleConversation?.conversationScope === "TEAM") && (
                                        <>
                                            <span>
                                                {SingleConversation.conversationMember.length} members
                                            </span>

                                            <span className="h-1 w-1 rounded-full bg-gray-500" />

                                            <span className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                                Active now
                                            </span>
                                        </>
                                    )}

                                {SingleConversation?.conversationScope === "PERSONAL" && (
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-green-500" />
                                        Online
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-gray-400">
                        <button className="rounded-lg p-2 transition hover:bg-[#252938] hover:text-white">
                            <RiSearchLine size={19} />
                        </button>

                        <button className="rounded-lg p-2 transition hover:bg-[#252938] hover:text-white">
                            <RiMoreLine size={20} className="rotate-90" />
                        </button>
                    </div>

                </div>
            </div>
            <UserChat />
            <form
                onSubmit={handleForm}
                className="h-16 shrink-0 border-t border-[#252938] px-4 sm:px-5 flex items-center gap-3"
            >
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#353B4D] bg-[#171A26] px-3 py-2.5 transition-colors">

                    <button
                        type="button"
                        className="shrink-0 text-gray-400 hover:text-white transition"
                    >
                        <RiAttachment2 size={21} />
                    </button>

                    <input
                        value={messageInput}
                        type="text"
                        onChange={(elem) => dispatch(setMessageInput(elem.target.value))}
                        className="w-full min-w-0 bg-transparent text-sm text-gray-100 outline-none placeholder:text-gray-500"
                        placeholder="Type a message..."
                    />

                    <button
                        type="button"
                        className="shrink-0 text-gray-400 hover:text-white transition"
                    >
                        <RiEmotionNormalLine size={21} />
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <RiSendPlaneFill size={19} />
                </button>
            </form>

        </div>
    )
}