
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth, useDoc, useFirestore, useMemoFirebase, useStorage } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

const postFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be a positive number.')
  ),
  state: z.string({ required_error: 'Please select a state.' }),
  localGovernment: z.string({ required_error: 'Please select a local government.' }),
  category: z.string({ required_error: 'Please select a category.' }),
});

type PostFormValues = z.infer<typeof postFormSchema>;

const categories = ["Phones", "Laptops", "Fashion", "Furniture", "Cars", "Books", "Other"];

export default function PostPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userRef = useMemoFirebase(() => auth.currentUser ? doc(firestore, 'users', auth.currentUser.uid) : null, [auth.currentUser, firestore]);
  const { data: userProfile } = useDoc(userRef);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      state: '',
      localGovernment: '',
      category: '',
    },
  });
  
  const selectedState = form.watch('state');

  const states = useMemo(() => {
    if (!userProfile?.country) return [];
    return countries.find(c => c.name === userProfile.country)?.states || [];
  }, [userProfile]);

  const localGovernments = useMemo(() => {
    return states.find(s => s.name === selectedState)?.localGovernments || [];
  }, [selectedState, states]);

  const currencySymbol = useMemo(() => {
    if (!userProfile?.country) return '$';
    return countries.find(c => c.name === userProfile.country)?.currency || '$';
  }, [userProfile]);

  useEffect(() => {
    form.setValue('localGovernment', '');
  }, [selectedState, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const currentFiles = [...imageFiles, ...files].slice(0, 5);
      setImageFiles(currentFiles);
      
      const previews = currentFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };
  
  const uploadImages = async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const storageRef = ref(storage, `products/${uuidv4()}-${file.name}`);
      await uploadBytes(storageRef, file);
      return getDownloadURL(storageRef);
    });

    return Promise.all(uploadPromises);
  };


  const onSubmit = async (data: PostFormValues) => {
    if (!auth.currentUser || !userProfile) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to post.' });
      return;
    }
    if (imageFiles.length === 0) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please upload at least one image.' });
        return;
    }

    setIsSubmitting(true);

    try {
        const imageUrls = await uploadImages(imageFiles);

        const productData = {
          ...data,
          country: userProfile.country,
          sellerId: auth.currentUser.uid,
          imageUrls: imageUrls,
          createdAt: serverTimestamp(),
        };

        const productsCollectionRef = collection(firestore, 'products');
        await addDoc(productsCollectionRef, productData);
        
        toast({
            title: 'Post Created!',
            description: 'Your item has been successfully listed for sale.',
        });
        router.push('/home');

    } catch (error) {
        console.error("Error creating post:", error);
        toast({
            variant: 'destructive',
            title: 'Upload Failed',
            description: 'Could not upload images or create post. Please try again.',
        });
        const contextualError = new FirestorePermissionError({
            operation: 'create',
            path: collection(firestore, 'products').path,
            requestResourceData: data,
        });
        errorEmitter.emit('permission-error', contextualError);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-secondary/50 min-h-screen">
      <div className="container mx-auto max-w-2xl py-4">
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Create a New Post</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <FormLabel>Photos (up to 5)</FormLabel>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {imagePreviews.map((src, index) => (
                      <div key={index} className="relative aspect-square">
                        <Image src={src} alt={`Preview ${index + 1}`} fill className="rounded-md object-cover" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {imagePreviews.length < 5 && (
                      <label className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed rounded-md cursor-pointer hover:bg-accent">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground text-center">Add Photo</p>
                        </div>
                        <input type="file" className="hidden" multiple accept="image/*" onChange={handleImageChange} disabled={isSubmitting} />
                      </label>
                    )}
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Vintage Leather Jacket" {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe your item in detail" {...field} disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price ({userProfile?.country})</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span className="text-muted-foreground sm:text-sm">{currencySymbol}</span>
                                </div>
                                <Input type="number" placeholder="75.00" className="pl-7" {...field} disabled={isSubmitting} />
                            </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                 <div className="space-y-4">
                    <FormLabel>Location</FormLabel>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <FormField
                            control={form.control}
                            name="state"
                            render={({ field }) => (
                                <FormItem>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting || !userProfile?.country}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select State" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {states.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="localGovernment"
                            render={({ field }) => (
                                <FormItem>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting || !selectedState}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Local Govt." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {localGovernments.map(lg => <SelectItem key={lg} value={lg}>{lg}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>


              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {isSubmitting ? 'Posting...' : 'Post Item'}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
