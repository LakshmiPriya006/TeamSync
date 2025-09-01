
'use server';

import { getAnalyticsData, getTeamForManager } from '@/lib/data';

export async function getAnalyticsAction(userId: string, days: number) {
    try {
        const data = await getAnalyticsData(userId, days);
        return { success: true, data };
    } catch (error) {
        console.error("Failed to get analytics data:", error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred' };
    }
}


export async function getTeamAnalyticsAction(managerId: string, days: number) {
    try {
        const teamMembers = await getTeamForManager(managerId);
        if (teamMembers.length === 0) {
            return { success: true, data: [], teamMembers: [] };
        }

        const teamAnalytics = await Promise.all(
            teamMembers.map(async (member) => {
                const analytics = await getAnalyticsData(member.uid, days);
                return {
                    userId: member.uid,
                    name: member.name,
                    ...analytics,
                };
            })
        );
        
        return { success: true, data: teamAnalytics, teamMembers };
    } catch (error) {
        console.error("Failed to get team analytics data:", error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred' };
    }
}
