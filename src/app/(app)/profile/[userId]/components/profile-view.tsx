
'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { SerializableAppUser, UserRole, Role } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getRolesAction, getUserAction, updateUserAction } from '../actions';
import { Calendar, Contact, Info, LoaderCircle, Mail, Pencil, Upload, UserCog, Award, X, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/navigation';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const profileSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .regex(/^[a-zA-Z\s]*$/, 'Name can only contain letters and spaces.'),
  phone: z.string().length(10, 'Phone number must be 10 digits.').optional().or(z.literal('')),
  role: z.custom<UserRole>(),
  gender: z.enum(['male', 'female', 'other', 'prefer-not-to-say']).optional(),
  address: z.string().optional(),
  photoURL: z.string().optional(),
  skills: z.array(z.string()).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function PhotoUploadCard({ 
    user, 
    onPhotoChange,
    isSubmitting
}: { 
    user: SerializableAppUser; 
    onPhotoChange: (photoURL: string) => void;
    isSubmitting: boolean;
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                onPhotoChange(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
                <Avatar className="w-32 h-32 border-4 border-background ring-2 ring-primary">
                    <AvatarImage src={user.photoURL ?? `https://picsum.photos/seed/${user.name}/300/300`} data-ai-hint="profile photo"/>
                    <AvatarFallback className="text-5xl">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                    <h3 className="text-2xl font-bold">{user.name}</h3>
                     <p className="text-sm text-muted-foreground">{formatRole(user.role)}</p>
                </div>
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept="image/png, image/jpeg, image/gif"
                    disabled={isSubmitting}
                />
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isSubmitting}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Photo
                </Button>
            </CardContent>
        </Card>
    );
}

export function ProfileView({ userId }: { userId: string }) {
    const { toast } = useToast();
    const { appUser: currentUser } = useAuth();
    const router = useRouter();
    const [user, setUser] = useState<SerializableAppUser | null>(null);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const canEdit = currentUser?.uid === userId;
    const isViewingOther = currentUser?.uid !== userId;

    const { control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: '',
            phone: '',
            role: 'associate',
            gender: 'prefer-not-to-say',
            address: '',
            photoURL: '',
            skills: [],
        }
    });
    
    const photoURL = watch('photoURL');
    const userSkills = watch('skills') || [];
    const [currentSkill, setCurrentSkill] = useState('');

    const getFormValues = (fetchedUser: SerializableAppUser): ProfileFormValues => {
        return {
            name: fetchedUser.name,
            phone: fetchedUser.phone?.replace('+91', '') ?? '',
            role: fetchedUser.role,
            gender: fetchedUser.gender ?? 'prefer-not-to-say',
            address: fetchedUser.address ?? '',
            photoURL: fetchedUser.photoURL ?? '',
            skills: fetchedUser.skills ?? [],
        }
    }

    const fetchUser = useCallback(async () => {
        if (!userId) return;
        try {
            setLoading(true);
            const [{ user: fetchedUser, error: userError }, { roles: fetchedRoles, error: rolesError }] = await Promise.all([
                getUserAction(userId),
                getRolesAction()
            ]);

            if (userError || !fetchedUser) {
                toast({ variant: 'destructive', title: 'Error', description: userError || 'User not found.' });
                return;
            }
             if (rolesError || !fetchedRoles) {
                toast({ variant: 'destructive', title: 'Error', description: rolesError || 'Could not load roles.' });
                return;
            }
            setUser(fetchedUser);
            setRoles(fetchedRoles.filter(r => r.id !== 'admin'));
            reset(getFormValues(fetchedUser));
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load profile data.' });
        } finally {
            setLoading(false);
        }
    }, [userId, toast, reset]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const onSubmit = async (data: ProfileFormValues) => {
        if (!canEdit) {
            toast({ variant: 'destructive', title: 'Unauthorized', description: 'You do not have permission to edit this profile.' });
            return;
        }
        setIsSubmitting(true);
        const dataToUpdate = {
            ...data,
            phone: data.phone ? `+91${data.phone}` : '',
        }

        const { success, error } = await updateUserAction(userId, dataToUpdate);
        if (success) {
            toast({ variant: 'success', title: 'Profile Updated', description: 'Your changes have been saved successfully.' });
            await fetchUser(); // Refetch data to show updated name on photo card etc.
            setIsEditing(false);
        } else {
            toast({ variant: 'destructive', title: 'Update Failed', description: error });
        }
        setIsSubmitting(false);
    };

    const handleCancel = () => {
        if (user) {
            reset(getFormValues(user));
        }
        setIsEditing(false);
    }

    const handleAddSkill = () => {
        if (currentSkill && !userSkills.includes(currentSkill)) {
            setValue('skills', [...userSkills, currentSkill], { shouldDirty: true });
            setCurrentSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setValue('skills', userSkills.filter(skill => skill !== skillToRemove), { shouldDirty: true });
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-4">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                    <div className="md:col-span-2">
                        <Skeleton className="h-96 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return <p>User not found.</p>;
    }
    
    const isFormDisabled = !isEditing || !canEdit;

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <UserCog className="h-8 w-8 text-primary" />
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">User Profile</h1>
                        <p className="text-muted-foreground">View and manage user details and settings.</p>
                    </div>
                </div>
                 {isViewingOther && (
                    <Button variant="outline" onClick={() => router.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                )}
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 space-y-6">
                        <PhotoUploadCard 
                            user={{...user, name: watch('name'), role: watch('role'), photoURL: photoURL ?? user.photoURL}} 
                            onPhotoChange={(newPhotoURL) => {
                                setValue('photoURL', newPhotoURL, { shouldDirty: true });
                                if(!isEditing) setIsEditing(true);
                            }}
                            isSubmitting={isSubmitting}
                        />
                         <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary"/>
                                    <span>Employment Info</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 text-sm">
                                <div className="grid gap-1.5">
                                    <span className="text-muted-foreground">Employee ID</span>
                                    <span className="font-mono text-xs p-1 bg-muted rounded-md w-fit">{user.uid}</span>
                                </div>
                                <div className="grid gap-1.5">
                                    <span className="text-muted-foreground">Joined Date</span>
                                    <span className="font-medium">{user.joinedAt ? format(new Date(user.joinedAt), 'PPP') : 'N/A'}</span>
                                </div>
                                {user.managerName && (
                                    <div className="grid gap-1.5">
                                        <span className="text-muted-foreground">Manager</span>
                                        <span className="font-medium">{user.managerName}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <Info className="h-6 w-6 text-primary"/>
                                        <span>Personal & Role Information</span>
                                    </CardTitle>
                                    <CardDescription className="mt-1.5">
                                        {canEdit ? "Update your personal and role details below." : "Viewing profile information."}
                                    </CardDescription>
                                </div>
                                {canEdit && !isEditing && (
                                    <Button type="button" variant="ghost" size="icon" onClick={() => setIsEditing(true)} className="h-8 w-8">
                                        <Pencil className="h-4 w-4" />
                                        <span className="sr-only">Edit Profile</span>
                                    </Button>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Controller
                                            name="name"
                                            control={control}
                                            render={({ field }) => <Input id="name" {...field} disabled={isFormDisabled} />}
                                        />
                                        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <div className="flex items-center gap-2">
                                            <Input value="+91" disabled className="w-16 bg-muted text-center font-medium h-10"/>
                                            <Controller
                                                name="phone"
                                                control={control}
                                                render={({ field }) => <Input id="phone" {...field} placeholder="98765 43210" disabled={isFormDisabled} maxLength={10} />}
                                            />
                                        </div>
                                        {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                                    </div>
                                </div>
                                 <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="flex items-center gap-2">
                                         <Mail className="h-4 w-4 text-muted-foreground" />
                                        <Input id="email" value={user.email ?? ''} disabled />
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="role">Role</Label>
                                        <Controller
                                            name="role"
                                            control={control}
                                            render={({ field }) => (
                                                <Select onValueChange={field.onChange} value={field.value} disabled>
                                                    <SelectTrigger id="role"><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        {roles.map(role => (
                                                            <SelectItem key={role.id} value={role.id} className="capitalize">
                                                                {formatRole(role.name)}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="gender">Gender</Label>
                                        <Controller
                                            name="gender"
                                            control={control}
                                            render={({ field }) => (
                                                <Select onValueChange={field.onChange} value={field.value} disabled={isFormDisabled}>
                                                    <SelectTrigger id="gender"><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="male">Male</SelectItem>
                                                        <SelectItem value="female">Female</SelectItem>
                                                        <SelectItem value="other">Other</SelectItem>
                                                        <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Controller
                                        name="address"
                                        control={control}
                                        render={({ field }) => <Textarea id="address" {...field} placeholder="123 Main St, Anytown, USA" className="min-h-[100px]" disabled={isFormDisabled} />}
                                    />
                                </div>
                                <Separator />
                                <div className="space-y-4">
                                    <Label className="flex items-center gap-2">
                                        <Award className="h-5 w-5 text-primary"/>
                                        <span className="text-base font-medium">Skills</span>
                                    </Label>
                                    {isFormDisabled && userSkills.length === 0 && (
                                        <p className="text-sm text-muted-foreground">No skills have been added yet.</p>
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        {userSkills.map((skill) => (
                                             <Badge key={skill} variant="secondary" className="pl-3 pr-1 py-1 text-sm">
                                                {skill}
                                                {!isFormDisabled && (
                                                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="ml-2 rounded-full hover:bg-background p-0.5">
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </Badge>
                                        ))}
                                    </div>
                                    {!isFormDisabled && (
                                        <div className="flex items-center gap-2">
                                            <Input 
                                                value={currentSkill}
                                                onChange={(e) => setCurrentSkill(e.target.value)}
                                                onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleAddSkill();}}}
                                                placeholder="Add a new skill..."
                                                disabled={isFormDisabled}
                                            />
                                            <Button type="button" variant="outline" onClick={handleAddSkill} disabled={isFormDisabled}>Add Skill</Button>
                                        </div>
                                    )}
                                </div>

                            </CardContent>
                           {isEditing && canEdit && (
                             <CardFooter className="justify-end gap-2">
                                <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
                            </CardFooter>
                           )}
                        </Card>
                    </div>
                </div>
            </form>
        </div>
    );
}
