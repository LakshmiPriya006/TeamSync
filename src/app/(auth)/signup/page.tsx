
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Eye, EyeOff } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Role, UserRole } from '@/types';
import { getRoles } from '@/lib/data';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchRoles() {
        try {
            setRolesLoading(true);
            const fetchedRoles = await getRoles();
            // Filter out 'admin' role for signup
            setAllRoles(fetchedRoles.filter(r => r.id !== 'admin'));
            setRole('associate'); // Default to associate
        } catch (error) {
            console.error("Failed to fetch roles:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load available roles.'})
        } finally {
            setRolesLoading(false);
        }
    }
    fetchRoles();
  }, [toast]);


  const validateName = (value: string) => {
    const nameRegex = /^[a-zA-Z\s]*$/;
    if (!value.trim()) {
      setNameError('Full Name is required.');
      return false;
    }
    if (!nameRegex.test(value)) {
      setNameError('Full Name can only contain letters and spaces.');
      return false;
    }
    setNameError('');
    return true;
  };
  
  const validateEmail = (value: string) => {
    const allowedDomain = '@nxtwave.co.in';
    const exceptionEmail = 'priya.m.reddy2006@gmail.com';
    if (!value) {
        setEmailError('Email is required.');
        return false;
    }
    if (!value.endsWith(allowedDomain) && value !== exceptionEmail) {
      setEmailError(`Please use a company email ending in ${allowedDomain}.`);
      return false;
    }
    setEmailError('');
    return true;
  }

  const handleNameBlur = () => {
    validateName(name);
  };
  
  const handleEmailBlur = () => {
    validateEmail(email);
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    const isNameValid = validateName(name);
    const isEmailValid = validateEmail(email);

    if (!isNameValid || !isEmailValid || !role) {
      toast({
        variant: 'destructive',
        title: 'Invalid Information',
        description: "Please correct the errors and select a role before submitting.",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Weak Password',
        description: 'Password should be at least 6 characters long.',
      });
      return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email: user.email,
        role: role,
        status: 'incomplete',
        skills: [],
        photoURL: user.photoURL,
        managerId: null,
        joinedAt: Timestamp.now(),
      });

      router.push('/create-profile');

    } catch (error: any) {
      console.error(error);
      let description = 'An unexpected error occurred. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'An account with this email already exists. Please try logging in.';
      }
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-sm w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Sign Up</CardTitle>
        <CardDescription>Create your account to join the team</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSignup} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="full-name">Full Name</Label>
            <Input 
              id="full-name" 
              placeholder="John Doe" 
              required 
              value={name} 
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) {
                  validateName(e.target.value);
                }
              }}
              onBlur={handleNameBlur}
              disabled={isLoading} 
              aria-invalid={!!nameError}
            />
            {nameError && <p className="text-sm text-destructive">{nameError}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required value={email} 
                onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) {
                        validateEmail(e.target.value);
                    }
                }} 
                onBlur={handleEmailBlur}
                disabled={isLoading}
                aria-invalid={!!emailError}
            />
            {emailError && <p className="text-sm text-destructive">{emailError}</p>}
          </div>
           <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)} disabled={isLoading || rolesLoading}>
                <SelectTrigger id="role">
                    <SelectValue placeholder={rolesLoading ? "Loading roles..." : "Select a role"} />
                </SelectTrigger>
                <SelectContent>
                   {allRoles.map(r => (
                        <SelectItem key={r.id} value={r.id} className="capitalize">{r.name}</SelectItem>
                   ))}
                </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2 relative">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type={showPassword ? 'text' : 'password'} 
              placeholder="At least 6 characters"
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              disabled={isLoading} 
            />
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="absolute right-1 top-7 h-7 w-7 text-muted-foreground"
              onClick={() => setShowPassword(prev => !prev)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
            </Button>
          </div>
          <Button type="submit" className="w-full" disabled={isLoading || rolesLoading}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Create an account
          </Button>
        </form>
        <div className="mt-4 text-center text-sm">
          Already have an account?{' '}
          <Link href="/login" className="underline">
            Login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
