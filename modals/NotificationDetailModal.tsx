import { Names } from "@/components/nameComponent/Names";
import { useAuth } from "@/contexts/authContext/AuthContext";
import { SenderType } from "@/store/slices/ChatSlice";
import { TimeInHour } from "@/utils/TimeAgo";
import {
    RiInformationLine,
    RiDeleteBin6Line,
} from "@remixicon/react";

import {
    RiCheckDoubleLine,
    RiCloseLine
} from "@remixicon/react";
import { useState } from "react";

export default function NotificationDetailModal({ openDetail, elem }: { openDetail: string | null, elem: SenderType }) {
    const { user } = useAuth()
    const [openRead, setOpenRead] = useState(false)
    return (
        <>
            {
                openDetail === elem.id && (
                    <>
                        <div className="absolute w-44 top-4 right-3 bg-[#111C33] border border-[#26334B] rounded-lg shadow-xl p-1.5 z-50">

                            <button onClick={() => { setOpenRead(prev => !prev) }} className="w-full flex items-center relative gap-3 px-3 py-2.5 rounded-md text-sm text-gray-300 hover:bg-[#1D2A43] transition-colors">
                                <RiInformationLine size={17} className="text-blue-400" />
                                Message Info
                                {
                                    openRead && (
                                        <div className="absolute w-64 -left-68 -top-10 bg-[#111C33] border border-[#26334B] rounded-lg shadow-xl p-3 z-50">

                                            <div className="flex items-center justify-between mb-3">
                                                <h3 className="text-sm font-semibold text-gray-200">
                                                    Message Info
                                                </h3>
                                                <RiCloseLine onClick={() => {
                                                    setOpenRead(true)
                                                    console.log(openRead);
                                                }} size={18} className="text-gray-400 cursor-pointer" />
                                            </div>

                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs text-gray-400">Read by</span>
                                                <span className="text-xs text-blue-400">{elem?.messageRead?.length ?? 0} members</span>
                                            </div>

                                            <div className="space-y-3">
                                                {
                                                    elem?.messageRead?.map((read) => {
                                                        return <div key={read?.id} className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-xs text-blue-400">
                                                                    <Names userName={read?.user?.username} />
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-gray-200">{read?.user?.username}</p>
                                                                    <p className="text-[10px] text-gray-500">
                                                                        <TimeInHour time={read?.readAt} timeZone={user?.timeZone ?? 'Asia/Karachi'} />
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <RiCheckDoubleLine className="text-blue-400" size={17} />
                                                        </div>
                                                    })
                                                }
                                            </div>

                                            <div className="border-t border-[#26334B] my-3" />

                                        </div>
                                    )
                                }
                            </button>
                            <div className="h-px bg-[#26334B] my-1" />
                            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                                <RiDeleteBin6Line size={17} />
                                Delete Message
                            </button>
                        </div>
                    </>
                )
            }
        </>

    )
}