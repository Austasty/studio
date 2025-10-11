
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import { Chrome, Facebook } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, UserCredential } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Checkbox } from '@/components/ui/checkbox';

const countries = [
    { name: 'United States', code: 'US', currency: '$', states: [
        { name: 'California', localGovernments: ['Los Angeles', 'San Francisco'] },
        { name: 'New York', localGovernments: ['New York City', 'Buffalo'] }
    ]},
    { name: 'Nigeria', code: 'NG', currency: '₦', states: [
        { name: 'Lagos', localGovernments: ['Ikeja', 'Badagry'] },
        { name: 'Abuja', localGovernments: ['Gwagwalada', 'Kuje'] }
    ]},
    { name: 'United Kingdom', code: 'GB', currency: '£', states: [
        { name: 'England', localGovernments: ['London', 'Manchester'] },
        { name: 'Scotland', localGovernments: ['Edinburgh', 'Glasgow'] }
    ]}
];

const categories = ["Phones", "Laptops", "Fashion", "Furniture", "Cars", "Books", "Other"];

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [localGovernment, setLocalGovernment] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const selectedCountryDetails = useMemo(() => countries.find(c => c.name === country), [country]);
  const states = useMemo(() => selectedCountryDetails?.states || [], [selectedCountryDetails]);
  const localGovernments = useMemo(() => states.find(s => s.name === state)?.localGovernments || [], [state, states]);

  useEffect(() => {
    setState('');
    setLocalGovernment('');
  }, [country]);

  useEffect(() => {
    setLocalGovernment('');
  }, [state]);


  const handlePasswordReset = async () => {
    if (!email) {
      toast({
        variant: 'destructive',
        title: 'Email required',
        description: 'Please enter your email address to reset your password.',
      });
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: 'Password Reset Email Sent',
        description: 'If an account exists for that email, a reset link has been sent.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    }
    setIsLoading(false);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category) 
        : [...prev, category]
    );
  };

  const createUserProfile = async (userCredential: UserCredential) => {
    const user = userCredential.user;
    const userDocRef = doc(firestore, 'users', user.uid);
    const profileData = {
      uid: user.uid,
      name: name,
      email: user.email,
      country: country,
      state: state,
      localGovernment: localGovernment,
      verificationStatus: 'New User',
      createdAt: new Date(),
      categoriesOfInterest: selectedCategories,
    };
    
    setDoc(userDocRef, profileData).catch((error) => {
      const contextualError = new FirestorePermissionError({
        operation: 'create',
        path: userDocRef.path,
        requestResourceData: profileData,
      });
      errorEmitter.emit('permission-error', contextualError);
      toast({
        variant: 'destructive',
        title: 'Profile Creation Failed',
        description: 'Could not save your profile information. Please contact support.',
      });
    });
  }

  const handleAuthAction = async () => {
    setIsLoading(true);
    if (mode === 'signup') {
       if (!name || !email || !password || !country || !state) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please fill out all required fields.' });
        setIsLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        toast({ variant: 'destructive', title: 'Error', description: 'Passwords do not match.' });
        setIsLoading(false);
        return;
      }
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await createUserProfile(userCredential);
        router.push('/home');
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Sign-up failed',
          description: error.message,
        });
      }
    } else {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        router.push('/home');
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Sign-in failed',
          description: error.message,
        });
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <Icons.logo className="mx-auto h-10 w-10 mb-4" />
          <CardTitle className="text-2xl">
            {mode === 'login' ? 'Welcome to TrustMart' : 'Create an Account'}
          </CardTitle>
          <CardDescription>
            {mode === 'login' ? 'Sign in to continue' : 'Enter your details to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mode === 'signup' && (
               <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  type="text" 
                  placeholder="John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            {mode === 'signup' && (
              <>
                <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Select onValueChange={setCountry} value={country} disabled={isLoading} required>
                        <SelectTrigger id="country">
                            <SelectValue placeholder="Select your country" />
                        </SelectTrigger>
                        <SelectContent>
                            {countries.map(c => <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Select onValueChange={setState} value={state} disabled={isLoading || !country} required>
                            <SelectTrigger id="state">
                                <SelectValue placeholder="Select State" />
                            </SelectTrigger>
                            <SelectContent>
                                {states.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="localGovernment">{selectedCountryDetails?.code === 'NG' ? 'LGA' : 'City/Town'}</Label>
                        <Select onValueChange={setLocalGovernment} value={localGovernment} disabled={isLoading || !state} required>
                            <SelectTrigger id="localGovernment">
                                <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                            <SelectContent>
                                {localGovernments.map(lg => <SelectItem key={lg} value={lg}>{lg}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {mode === 'login' && (
                  <button
                    onClick={handlePasswordReset}
                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    disabled={isLoading}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            {mode === 'signup' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input 
                    id="confirm-password" 
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
                <div className="space-y-3">
                  <Label>What are you interested in?</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map(category => (
                      <div key={category} className="flex items-center gap-2">
                        <Checkbox
                          id={`category-${category}`}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={() => handleCategoryChange(category)}
                          disabled={isLoading}
                        />
                        <Label htmlFor={`category-${category}`} className="font-normal text-sm">
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            <Button className="w-full" onClick={handleAuthAction} disabled={isLoading}>
              {isLoading ? 'Loading...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
            </Button>
          </div>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" disabled={isLoading}>
              <Chrome className="mr-2 h-4 w-4" />
              Google
            </Button>
            <Button variant="outline" disabled={isLoading}>
              <Facebook className="mr-2 h-4 w-4" />
              Facebook
            </Button>
          </div>
           <div className="mt-4 text-center text-sm">
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button className="underline" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
    