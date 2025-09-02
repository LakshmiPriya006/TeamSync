
'use client';

import { useParams } from 'next/navigation';
import { ProfileView } from './components/profile-view';


export default function ProfilePage() {
    const { userId } = useParams();

    if (!userId || typeof userId !== 'string') {
        return <div>Invalid User</div>;
    }
    
    // By passing the userId as a key, we ensure that navigating between
    // different user profiles (e.g., from /profile/user1 to /profile/user2)
    // will cause the ProfileView component to fully remount, resetting its state.
    // This prevents stale data from being shown and provides a cleaner UX.
    return <ProfileView key={userId} userId={userId} />;
}
