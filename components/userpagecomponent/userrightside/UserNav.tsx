"use client"
import { Names } from "@/components/nameComponent/Names"
import { useAuth } from "@/contexts/authContext/AuthContext"
import { RiMessage2Line, RiNotification2Line, RiSearch2Line } from "@remixicon/react"
import { useSearchData, useUserSearch } from "@/contexts/searchcontext/userSearchContext"
import { useRouter } from "next/navigation"
import NotificationModal from "@/modals/NotificationModal"
import { useAppDispatch, useAppSelector } from "@/hooks/reduxhooks"
import { setNotificationModal } from "@/store/slices/ChatSlice"

export default function UserNav() {
    const { setOpenSearchModal } = useUserSearch()
    const { setSearchInput, searchInput } = useSearchData()
    const { user } = useAuth()

    const router = useRouter()
    const dispatch = useAppDispatch()
    const { getNotification } = useAppSelector((state) => state.chatNotification)

    function handleSubmit(e: { preventDefault: () => void }) {
        e.preventDefault()
        const query = searchInput.trim()
        if (!query) return
        router.push(`/user/search?query=${query}`)
        setSearchInput('')
        setOpenSearchModal(false)
    }

    return (
        <div className="w-[81%] h-20 bg-[#0F111A] border-b fixed right-0  border-[#252938] z-[290]">
            <div className=" flex items-center justify-between w-full h-full px-6 ">
                <form onSubmit={handleSubmit} className="w-full" >
                    <div onClick={() => { setOpenSearchModal(true) }} className="w-[53%] border flex items-center gap-3 px-3  py-3 border-[#3b4157] rounded-md">
                        <RiSearch2Line className="text-[#A1A7B8] w-5 h-5" />
                        <input onChange={(elem) => { setSearchInput(elem.target.value) }} value={searchInput} type="text" placeholder="Search Anthing..." className="outline-0 text-[14px] w-full" />
                    </div>
                </form>
                <div className="flex items-center gap-6 relative">
                    <RiNotification2Line className="w-6 h-6 text-[#A1A7B8] hover:text-[#E5E7EB]" />
                    <RiMessage2Line onClick={() => { dispatch(setNotificationModal(true)) }} className="w-6 h-6 text-[#A1A7B8] hover:text-[#E5E7EB]" />
                    <div className="w-4 h-4 bg-blue-500 rounded-full text-xs absolute flex items-center justify-center left-13 top-3">
                        {getNotification?.length || 0}
                    </div>
                    <NotificationModal />
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded-full overflow-hidden relative">
                            {
                                user?.pfp && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={user?.pfp} alt="User pfp" className="w-full h-full absolute z-30" />
                                )
                            }
                            <div className="w-full h-full z-29 absolute bg-blue-600 rounded-full flex items-center justify-center">
                                {
                                    user?.username && (
                                        <Names userName={user?.username} />
                                    )
                                }
                            </div>
                        </div>
                        <div className="text-[12px] font-semibold">
                            <div className="text-[#dfe1e4]">{user?.username}</div>
                            <div className="text-[10px] border rounded w-fit p-0.5 border-[#223064] text-[#6366F1]">User</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}