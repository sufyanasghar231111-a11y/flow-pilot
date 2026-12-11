"use client"
import { configureStore } from "@reduxjs/toolkit";
import recentReducer from '@/store/slices/RecentSlice'
import weeklyReducer from '@/store/slices/WeeklySlice'
import { comparisonReducer, customTabReducer, filterEventReducer, filterReducer, filterTaskReducer, filterTeamReducer, showReportReducer, taskShowReducer, teamShowReducer } from "./slices/reportSlice";
import { allReadReducer, CustomTabReducer, deleteSingleReducer, MarkAsSingleReducer, notificationReducer, StatReducer } from "./slices/NotificationSlice";
import { PfpReducer } from "./slices/PfpSlice";
import { searchInputReducer, searchModalReducer, searchPageReducer, themeReducer } from "./slices/ThemeSlice";
import { activityCustomTabReducer, recentActivityReducer, singleTaskReducer, totalStatReducer, updateModalReducer, updateTaskReducer, userAllDataReducer } from "./slices/userSlice";
import { getNotificationReducer, markAllReadReducer, singleMarkReducer, deleteSingleNotificationReducer, notificationTabReducer } from "./slices/userNotificationSlice";
import { chatNotification, chatNotificationReducer, createMessageReducer, customMessengerReducer, getConversationReducer, getMessageReducer, messageInputReducer, notificationModalReducer, singleConversationReducer } from "./slices/ChatSlice";

export const store = configureStore({
    reducer: {
        recent: recentReducer,
        weekly: weeklyReducer,
        comparison: comparisonReducer,
        customTab: customTabReducer,
        filterData: filterReducer,
        showReport: showReportReducer,
        filterTask: filterTaskReducer,
        showTaskReport: taskShowReducer,
        filterTeam: filterTeamReducer,
        showTeamReport: teamShowReducer,
        filterEvent: filterEventReducer,
        notificationStat: StatReducer,
        notificationDetail: notificationReducer,
        allRead: allReadReducer,
        notificationTab: CustomTabReducer,
        markSingle: MarkAsSingleReducer,
        deleteSingle: deleteSingleReducer,
        PfpUrl: PfpReducer,
        themeReducer: themeReducer,
        searchInput: searchInputReducer,
        searchModal: searchModalReducer,
        searchPage: searchPageReducer,
        totalStat: totalStatReducer,
        allData: userAllDataReducer,
        recentActivity: recentActivityReducer,
        updateTaskData: updateTaskReducer,
        updateModal: updateModalReducer,
        singleTask: singleTaskReducer,
        activityCustomTab: activityCustomTabReducer,
        userNotification: getNotificationReducer,
        markAllRead: markAllReadReducer,
        singleMark: singleMarkReducer,
        deleteSingleNotification: deleteSingleNotificationReducer,
        notificationCustomTab: notificationTabReducer,
        getConversation: getConversationReducer,
        singleConversation: singleConversationReducer,
        createMessage: createMessageReducer,
        messageInput: messageInputReducer,
        getMessage: getMessageReducer,
        customMessenger: customMessengerReducer,
        chatNotification: chatNotificationReducer,
        notificationModal: notificationModalReducer
    }
})

export type AppStore = typeof store
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch