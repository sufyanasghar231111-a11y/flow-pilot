"use client"
import { useAuth, useLogin } from "@/contexts/authContext/AuthContext"
import { useAppDispatch, useAppSelector } from "@/hooks/reduxhooks"
import { setMessengerTab } from "@/store/slices/ChatSlice"
import { chatNotificationReadThunk, getConversatioThunk, readMessageThunk } from "@/store/thunks/chatThunk"
import { TimeZone } from "@/utils/TimeAgo"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export default function MessengerLeftSide() {

    const dispatch = useAppDispatch()
    const { user } = useAuth()
    const { authReady } = useLogin()
    useEffect(() => {
        if (!authReady || user?.role !== 'USER') return
        dispatch(getConversatioThunk())
    }, [authReady, dispatch, user?.role])
    const { getConversation } = useAppSelector((state) => state.getConversation)
    const { messengerTab } = useAppSelector((state) => state.customMessenger)
    const { getNotification } = useAppSelector((state) => state.chatNotification)

    const filterData = getConversation.filter(elem => {
        if (messengerTab === 'All') return true
        if (messengerTab === 'Direct') return elem.participantsType === 'DIRECT'
        if (messengerTab === 'Groups') return elem.participantsType === 'GROUP'
        if (messengerTab === 'Teams') return elem.conversationScope === 'TEAM'
        return true
    })

    const pathName = usePathname()
    const tab = [
        {
            name: 'All',
            total: getConversation.length
        },
        {
            name: 'Direct',
            total: getConversation.filter(elem => elem.participantsType === 'DIRECT').length
        },
        {
            name: 'Groups',
            total: getConversation.filter(elem => elem.participantsType === 'GROUP').length
        },
        {
            name: 'Teams',
            total: getConversation.filter(elem => elem.conversationScope === 'TEAM').length
        },
    ]

    return (
        <div className="w-[26%] h-122 card rounded-md overflow-y-auto">

            <div className="border border-gray-700/60 mx-2 my-3 px-1 pt-1 rounded-md flex items-center gap-1">
                {tab.map((elem, index) => (
                    <button onClick={() => { dispatch(setMessengerTab(elem.name)) }}
                        key={index}
                        className={`flex-1 min-w-0 px-1 py-2 rounded-t-md text-xs flex items-center justify-center gap-1 border-b-2 whitespace-nowrap ${messengerTab === elem.name
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500'
                            : 'text-gray-400 border-transparent hover:bg-gray-700/40'
                            }`}
                    >
                        {elem.name}
                        <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-blue-500 text-white">
                            {elem.total}
                        </span>
                    </button>
                ))}
            </div>
            <div className="flex flex-col gap-2">
                <div className="">
                    {
                        filterData.map((elem, index) => {
                            return <div onClick={() => { dispatch(readMessageThunk(elem.id))
                                dispatch(chatNotificationReadThunk(elem.id))
                             }}
                                key={elem.id}
                                className={`p-3 border-b border-[#252938] ${pathName === `/user/messenger/${elem.id}` ? 'bg-blue-500/10' : 'hover:bg-gray-700/50 transition-colors'}  ${index === 0 ? 'rounded-t-md' : ''
                                    } `}
                            >
                                <Link
                                    href={`/user/messenger/${elem.id} `}
                                    className="flex items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <div className="w-12 h-12 shrink-0 rounded-full border border-[#353B4D] bg-[#252938] flex items-center justify-center">
                                            <span className="text-sm font-semibold text-gray-300">
                                                {elem.conversationScope === 'TEAM'
                                                    ? 'T'
                                                    : elem.conversationScope === 'PROJECT'
                                                        ? elem.project.name.charAt(0).toUpperCase()
                                                        : 'S'}
                                            </span>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h1 className="font-semibold text-sm text-gray-100 truncate">
                                                {elem.conversationScope === 'PROJECT' && elem.project.name}

                                                {elem.conversationScope === 'TEAM' && 'Team'}

                                                {elem.participantsType === 'PERSONAL' && 'Sufyan'}
                                            </h1>

                                            <p className="text-gray-400 text-xs truncate mt-1">
                                                {elem.message.slice(0, 1).map(elem => elem.content)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        <span className="text-[11px] text-blue-400 whitespace-nowrap">
                                            {elem.message.slice(0, 1).map(elem => (
                                                <span key={elem.id}><TimeZone time={elem.createdAt} timeZone={user?.timeZone ?? 'Asia/Karachi'} dateFormat={user?.dateFormat ?? 'YYYY-MM-DD'} /></span>
                                            ))}
                                        </span>
                                        {
                                            getNotification?.length > 0 && (
                                                <span className="w-5 h-5 rounded-full text-[11px] font-medium bg-blue-600 text-white flex items-center justify-center">
                                                    {getNotification?.length || 0}
                                                </span>
                                            )
                                        }
                                    </div>
                                </Link>
                                
                            </div>
                        })
                    }
                </div>
            </div>
        </div>
    )
}