import MessengerHeader from "@/components/userpagecomponent/userrightside/messenger/MessangerHeader";
import MessengerLeftSide from "@/components/userpagecomponent/userrightside/messenger/MessengerLeftSide";
import UserNav from "@/components/userpagecomponent/userrightside/UserNav";
import { ReactNode } from "react";

export default function MessengerLayout({ children }: { children: ReactNode }) {
    return (
        <div className="w-full h-full">
            <UserNav />
            <MessengerHeader />

            <div className="flex gap-2 px-2 py-2">
                <MessengerLeftSide />
                <main className="flex-1 min-w-0">
                    {children}
                </main>
            </div>
        </div>
    )
}