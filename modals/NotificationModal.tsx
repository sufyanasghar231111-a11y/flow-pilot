"use client"
import { useLogin } from "@/contexts/authContext/AuthContext";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxhooks";
import { setNotificationModal } from "@/store/slices/ChatSlice";
import { chatNotificationReadThunk, chatNotificationThunk } from "@/store/thunks/chatThunk";
import { RiMessage3Line, RiCloseLine, RiNotification3Line } from "@remixicon/react";
import Link from "next/link";
import { useEffect } from "react";


export default function NotificationModal() {
    const { authReady } = useLogin()
    const { getNotification } = useAppSelector((state) => state.chatNotification)
    const dispatch = useAppDispatch()
    const { notificalModal } = useAppSelector((state) => state.notificationModal)

    useEffect(() => {
        if (!authReady) return
        dispatch(chatNotificationThunk())
    }, [authReady, dispatch])

    return (
        <>
            {notificalModal && (
                <div className="absolute top-10 right-40 w-80 card rounded-lg border border-[#26334B] shadow-xl z-50 overflow-hidden">

                    <div className="flex items-center justify-between px-3 py-3 border-b border-[#26334B]">
                        <h3 className="text-sm font-semibold">Notifications</h3>
                        <RiCloseLine onClick={() => { dispatch(setNotificationModal(false)) }} size={18} className="text-gray-400 cursor-pointer" />
                    </div>

                    <div className="max-h-80 overflow-y-auto custom-scrollbar">
                        {
                            getNotification.length > 0 ? (
                                getNotification.map((item) => (
                                    <div onClick={() => {
                                        dispatch(chatNotificationReadThunk(item.conversationId))
                                        dispatch(setNotificationModal(false))
                                    }}
                                        key={item.id}
                                        className="flex gap-3 px-3 py-3 border-b border-[#26334B]/70 hover:bg-[#1A2740] cursor-pointer"
                                    >
                                        <Link href={`/user/messenger/${item.conversationId}`}>
                                            <div className="w-8 h-8 shrink-0 rounded-full bg-blue-500/15 flex items-center justify-center">
                                                <RiMessage3Line size={16} className="text-blue-400" />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-xs font-semibold text-gray-200 truncate">
                                                        {item.message.sender.username}
                                                    </p>
                                                    <span className="text-[10px] text-gray-500 whitespace-nowrap">
                                                        {item.createdAt}
                                                    </span>
                                                </div>

                                                <p className="text-[11px] text-blue-400 mt-0.5">
                                                    {item.conversation.project.name}
                                                </p>

                                                <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                                                    {item.message.content}
                                                </p>
                                            </div>

                                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0" />

                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center h-40 gap-2">
                                    <div className="w-10 h-10 rounded-full bg-[#1A2740] flex items-center justify-center">
                                        <RiNotification3Line size={20} className="text-gray-500" />
                                    </div>

                                    <p className="text-sm font-medium text-gray-300">
                                        No notifications yet
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        You&apos;re all caught up!
                                    </p>
                                </div>
                            )
                        }
                    </div>

                </div>
            )}
        </>
    )
}