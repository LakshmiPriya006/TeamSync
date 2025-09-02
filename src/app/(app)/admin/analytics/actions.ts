
'use server';

import { getAllUsersAnalytics } from '@/lib/data';

export async function getAllUsersAnalyticsAction(days: number) {
    try {
        const data = await getAllUsersAnalytics(days);
        return { success: true, data };
    } catch (error) {
        console.error("Failed to get all users analytics data:", error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred', data: [] };
    }
}
