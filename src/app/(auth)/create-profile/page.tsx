
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { LoaderCircle, Upload, X, Check, ArrowRight } from 'lucide-react';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

export default function CreateProfilePage() {
    const { appUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [phone, setPhone] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [gender, setGender] = useState('');
    const [address, setAddress] = useState('');
    const [photoURL, setPhotoURL] = useState<string | null>(null);
    const [skills, setSkills] = useState<string[]>([]);
    const [currentSkill, setCurrentSkill] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && !appUser) {
            router.replace('/login');
        }
         if (appUser?.status !== 'incomplete') {
            router.replace('/dashboard');
        }
    }, [appUser, authLoading, router]);

    const validatePhone = (number: string) => {
        const phoneRegex = /^\d{10}$/;
        if (number && !phoneRegex.test(number)) {
            setPhoneError('Phone number must be 10 digits.');
            return false;
        }
        setPhoneError('');
        return true;
    };
    
    const handlePhoneBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        validatePhone(e.target.value);
    }
    
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoURL(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddSkill = () => {
        if (currentSkill && !skills.includes(currentSkill)) {
            setSkills([...skills, currentSkill]);
            setCurrentSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setSkills(skills.filter(skill => skill !== skillToRemove));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!appUser) return;
        
        if (!validatePhone(phone)) {
            toast({
                variant: 'destructive',
                title: 'Invalid Phone Number',
                description: 'Please enter a valid 10-digit phone number.',
            });
            return;
        }

        setIsLoading(true);

        try {
            const userRef = doc(db, 'users', appUser.uid);
            await updateDoc(userRef, {
                phone: phone ? `+91${phone}` : '',
                gender,
                address,
                photoURL: photoURL ?? appUser.photoURL,
                skills,
                status: 'pending',
            });
            toast({
                title: 'Profile Submitted!',
                description: 'Your profile is now pending admin approval.',
            });
            router.push('/pending-approval');
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Submission Failed', description: 'Could not update your profile. Please try again.' });
            setIsLoading(false);
        }
    };
    
    if (authLoading || !appUser) {
        return (
             <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <Card className="mx-auto max-w-2xl w-full">
            <CardHeader className="text-center">
                <h1 className="text-3xl font-bold">Complete Your Profile</h1>
                <p className="text-muted-foreground">Welcome, {appUser.name}! Let's set up your profile.</p>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-8">
                     <div className="flex flex-col items-center gap-4">
                        <Avatar className="w-24 h-24 border-4 border-background ring-2 ring-primary">
                            <AvatarImage src={photoURL ?? `https://picsum.photos/seed/${appUser.name}/300/300`} />
                            <AvatarFallback className="text-4xl">{getInitials(appUser.name)}</AvatarFallback>
                        </Avatar>
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Photo
                        </Button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="flex items-center gap-2">
                                <Input value="+91" disabled className="w-16 bg-muted text-center font-medium"/>
                                <Input 
                                    id="phone" 
                                    placeholder="98765 43210" 
                                    value={phone} 
                                    onChange={e => setPhone(e.target.value)} 
                                    onBlur={handlePhoneBlur}
                                    maxLength={10}
                                />
                            </div>
                             {phoneError && <p className="text-sm text-destructive">{phoneError}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="gender">Gender</Label>
                             <Select onValueChange={setGender} value={gender}>
                                <SelectTrigger id="gender"><SelectValue placeholder="Select gender" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                     <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea id="address" placeholder="123 Main St, Anytown, USA" value={address} onChange={e => setAddress(e.target.value)} />
                    </div>

                     <div className="space-y-2">
                        <Label htmlFor="skills">Skills</Label>
                         <div className="flex items-center gap-2">
                            <Input 
                                id="skills" 
                                placeholder="e.g. React, TypeScript..." 
                                value={currentSkill} 
                                onChange={e => setCurrentSkill(e.target.value)} 
                                onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleAddSkill();}}}
                            />
                            <Button type="button" onClick={handleAddSkill}>Add</Button>
                        </div>
                         <div className="flex flex-wrap gap-2 pt-2">
                            {skills.map(skill => (
                                <Badge key={skill} variant="secondary" className="pl-3 pr-1 py-1 text-sm">
                                    {skill}
                                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="ml-2 rounded-full hover:bg-background p-0.5">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                         {isLoading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> :  <Check className="mr-2 h-4 w-4" />}
                        Submit for Approval
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}

