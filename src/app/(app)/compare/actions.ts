
'use server';

import { getAnalyticsData, getUser, AnalyticsData } from '@/lib/data';
import { SerializableAppUser } from '@/types';

type ComparisonData = {
    user: SerializableAppUser;
    analytics: AnalyticsData;
}

function serializeUser(user: any): SerializableAppUser {
    return {
        ...user,
        joinedAt: user.joinedAt?.toDate().toISOString(),
    }
}

export async function getComparisonDataAction(userIds: string[]): Promise<{
    success: boolean;
    data?: ComparisonData[];
    error?: string;
}> {
    try {
        if (userIds.length === 0) {
            return { success: true, data: [] };
        }

        const dataPromises = userIds.map(async (uid) => {
            const user = await getUser(uid);
            if (!user) return null;

            // We'll get analytics for the last 30 days by default for comparison
            const analytics = await getAnalyticsData(uid, 30);
            return { user: serializeUser(user), analytics };
        });

        const results = await Promise.all(dataPromises);
        const data = results.filter((r): r is ComparisonData => r !== null);
        
        return { success: true, data };
    } catch (error) {
        console.error("Failed to get comparison data:", error);
        return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
    