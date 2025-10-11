
'use client';

import { useRef, useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { BadgeCheck, Camera, Star, Edit, LogOut, Loader2, Users, MoreVertical, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth, useCollection, useDoc, useFirestore, useUser, useMemoFirebase, useStorage } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useParams, useRouter } from 'next/navigation';
import { collection, doc, query, where, updateDoc, getCountFromServer, runTransaction, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import Loading from '@/app/loading';
import ReviewCard, { type Review } from '@/components/review-card';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

const profileFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).optional(),
  bio: z.string().max(160, { message: 'Bio must not be longer than 160 characters.' }).optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;


function ReviewDialog({ sellerId, sellerName, currentUserId, currentUser, trigger }: { sellerId: string, sellerName: string, currentUserId: string, currentUser: any, trigger: React.ReactNode }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const handleSubmitReview = async () => {
        if (!currentUser) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to leave a review.' });
            return;
        }
        if (rating === 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please select a star rating.' });
            return;
        }
        if (comment.trim() === '') {
            toast({ variant: 'destructive', title: 'Error', description: 'Please leave a comment.' });
            return;
        }
        if (currentUserId === sellerId) {
             toast({ variant: 'destructive', title: 'Error', description: 'You cannot review yourself.' });
            return;
        }

        setIsSubmitting(true);

        const reviewsRef = collection(firestore, 'reviews');
        const sellerRef = doc(firestore, 'users', sellerId);

        try {
            await runTransaction(firestore, async (transaction) => {
                const sellerDoc = await transaction.get(sellerRef);
                if (!sellerDoc.exists()) {
                    throw "Seller document does not exist!";
                }

                const oldRating = sellerDoc.data().rating || 0;
                const oldReviewsCount = sellerDoc.data().reviews || 0;

                const newReviewsCount = oldReviewsCount + 1;
                const newRating = (oldRating * oldReviewsCount + rating) / newReviewsCount;
                
                transaction.update(sellerRef, { 
                    rating: newRating,
                    reviews: newReviewsCount
                });

                const newReviewRef = doc(reviewsRef);
                transaction.set(newReviewRef, {
                    revieweeId: sellerId,
                    reviewerId: currentUserId,
                    reviewerName: currentUser.displayName || 'Anonymous',
                    reviewerProfilePicture: currentUser.photoURL || '',
                    rating,
                    comment,
                    timestamp: serverTimestamp(),
                });
            });

            toast({
                title: 'Review Submitted!',
                description: `Thank you for your feedback on ${sellerName}.`,
            });
            setIsOpen(false);
            setRating(0);
            setComment('');

        } catch (error: any) {
             const contextualError = new FirestorePermissionError({
                operation: 'create',
                path: reviewsRef.path,
                requestResourceData: { rating, comment },
            });
            errorEmitter.emit('permission-error', contextualError);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Leave a review for {sellerName || 'this user'}</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <div className="space-y-2">
                        <Label>Rating</Label>
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, index) => (
                                <Star
                                    key={index}
                                    className={`w-8 h-8 cursor-pointer transition-colors ${index < rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 hover:text-amber-300'}`}
                                    onClick={() => setRating(index + 1)}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="comment">Comment</Label>
                        <Textarea 
                            id="comment" 
                            placeholder="Share your experience with this user..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isSubmitting}>Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSubmitReview} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Submit Review
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ProductPostCard({ product, isOwner }: { product: any, isOwner: boolean }) {
    const router = useRouter();
    const firestore = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const currencySymbol = product?.country === 'Nigeria' ? '₦' : product?.country === 'United Kingdom' ? '£' : '$';

    const handleDelete = async () => {
        if (!isOwner) return;

        setIsDeleting(true);
        try {
            const imageDeletePromises = product.imageUrls.map((url: string) => {
                const imageRef = ref(storage, url);
                return deleteObject(imageRef);
            });
            await Promise.all(imageDeletePromises);

            await deleteDoc(doc(firestore, 'products', product.id));

            toast({ title: 'Success', description: 'Product has been deleted.' });
            setIsDeleteDialogOpen(false);
        } catch (error) {
            console.error("Error deleting product:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete product.' });
            setIsDeleting(false);
        }
    };

    return (
        <>
            <Card className="relative group">
                {isOwner && (
                    <div className="absolute top-2 right-2 z-10">
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="secondary" size="icon" className="h-8 w-8">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => router.push(`/post?edit=${product.id}`)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}
                <Image src={product.imageUrls[0]} alt={product.title} width={400} height={300} className='aspect-[4/3] object-cover rounded-t-lg' data-ai-hint="product image" />
                <div className='p-2'>
                    <p className='font-semibold truncate'>{product.title}</p>
                    <p className='text-sm text-primary font-bold'>{currencySymbol}{product.price.toFixed(2)}</p>
                </div>
            </Card>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your product and remove its images from our servers.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

export default function ProfilePage() {
  const { toast } = useToast();
  const { user: currentUser, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;

  const isOwnProfile = currentUser?.uid === userId;

  const userRef = useMemoFirebase(() => userId ? doc(firestore, 'users', userId) : null, [userId, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userRef);
  
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isCountsLoading, setIsCountsLoading] = useState(true);

  const userProductsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, 'products'), where('sellerId', '==', userId));
  }, [userId, firestore]);
  const { data: products, isLoading: areProductsLoading } = useCollection(userProductsQuery);

  const userReviewsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, 'reviews'), where('revieweeId', '==', userId));
  }, [userId, firestore]);
  const { data: reviews, isLoading: areReviewsLoading } = useCollection<Review>(userReviewsQuery);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const coverImageInputRef = useRef<HTMLInputElement>(null);
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  
  const [coverUrl, setCoverUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      bio: ''
    }
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        name: userProfile.name || '',
        bio: userProfile.bio || '',
      });
      setAvatarUrl(userProfile.profilePicture || '');
      setCoverUrl(userProfile.coverPicture || '');
    }
  }, [userProfile, form]);
  
  useEffect(() => {
      if (!userId) return;
      
      const fetchFollowCounts = async () => {
          setIsCountsLoading(true);
          try {
              if (userId) {
                const followersRef = collection(firestore, `users/${userId}/followers`);
                const followingRef = collection(firestore, `users/${userId}/following`);

                const followersSnap = await getCountFromServer(followersRef);
                const followingSnap = await getCountFromServer(followingRef);
                
                setFollowerCount(followersSnap.data().count);
                setFollowingCount(followingSnap.data().count);
              }
          } catch (error) {
              console.error("Failed to fetch follow counts:", error);
              toast({ variant: 'destructive', title: 'Error', description: 'Could not load follower counts.' });
          } finally {
              setIsCountsLoading(false);
          }
      };
      
      fetchFollowCounts();
  }, [userId, firestore, toast]);

  
  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
      router.push('/login');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Logout Failed', description: error.message });
    }
  };

  const onSubmit = async (data: ProfileFormValues) => {
    if (!userRef) return;
    setIsSubmitting(true);
    try {
        const updateData: any = {};
        if (data.name) updateData.name = data.name;
        if (data.bio) updateData.bio = data.bio;

        await updateDoc(userRef, updateData);
        
        form.reset({
            name: updateData.name || userProfile?.name,
            bio: updateData.bio || userProfile?.bio,
        });

        toast({
            title: 'Profile Updated',
            description: 'Your profile has been successfully updated.',
        });
        setIsEditDialogOpen(false);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>, imageType: 'cover' | 'profile') => {
    const file = e.target.files?.[0];
    if (file && userRef) {
      setIsSubmitting(true);
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageUrl = event.target?.result as string;
         if (imageType === 'cover') {
            try {
                await updateDoc(userRef, { coverPicture: imageUrl });
                setCoverUrl(imageUrl);
                toast({ title: 'Cover photo updated.' });
            } catch (error: any) {
                 toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
            }
          } else {
            try {
                await updateDoc(userRef, { profilePicture: imageUrl });
                setAvatarUrl(imageUrl);
                toast({ title: 'Profile picture updated.' });
            } catch (error: any) {
                toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
            }
          }
          setIsSubmitting(false);
      }
      reader.readAsDataURL(file);
    }
  };

  const isLoading = isUserLoading || isProfileLoading || areProductsLoading || isCountsLoading || areReviewsLoading;

  if (isLoading) {
    return <Loading />;
  }
  
  if (!userProfile) {
    return <div className="text-center py-10">User not found.</div>
  }

  const displayName = userProfile?.name || 'User';
  const displayBio = userProfile?.bio || 'No bio yet.';
  const displayAvatar = avatarUrl;

  return (
    <div className="bg-secondary/50 min-h-full">
      <div className="container mx-auto max-w-2xl">
        <Card className="overflow-hidden -mt-4 sm:mt-0 rounded-none sm:rounded-xl sm:shadow-md">
          <CardContent className="p-0">
            <div className="relative h-48 w-full bg-muted">
              {coverUrl ? (
                <Image
                  src={coverUrl}
                  alt="Cover photo"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted"></div>
              )}
              {isOwnProfile && (
                <div className="absolute bottom-4 right-4">
                    <Button variant="secondary" size="sm" onClick={() => coverImageInputRef.current?.click()} disabled={isSubmitting}>
                        <Camera className="mr-2 h-4 w-4" />
                        Edit cover
                    </Button>
                    <input
                      type="file"
                      ref={coverImageInputRef}
                      onChange={(e) => handleImageChange(e, 'cover')}
                      className="hidden"
                      accept="image/*"
                      disabled={isSubmitting}
                    />
                </div>
              )}
            </div>
            <div className="p-4 relative">
              <div className={cn("absolute -top-16 left-4", isOwnProfile && "group")}>
                <Avatar className="w-32 h-32 border-4 border-card">
                  {displayAvatar && <AvatarImage src={displayAvatar} alt={displayName} />}
                  <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                {isOwnProfile && (
                    <>
                        <div 
                        className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={() => !isSubmitting && profileImageInputRef.current?.click()}
                        >
                        {!isSubmitting && <Camera className="h-8 w-8 text-white" />}
                        </div>
                        <input
                            type="file"
                            ref={profileImageInputRef}
                            onChange={(e) => handleImageChange(e, 'profile')}
                            className="hidden"
                            accept="image/*"
                            disabled={isSubmitting}
                        />
                    </>
                )}
              </div>

              <div className="flex justify-end items-start gap-2">
                {isOwnProfile ? (
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                        <Edit className='mr-2 h-4 w-4' />
                        Edit profile
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                        <DialogTitle>Edit profile</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                            <div className="grid gap-4 py-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                <FormItem className="grid grid-cols-4 items-center gap-4">
                                    <FormLabel className="text-right">Name</FormLabel>
                                    <FormControl>
                                    <Input {...field} className="col-span-3" />
                                    </FormControl>
                                    <FormMessage className="col-span-4 pl-[105px]" />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="bio"
                                render={({ field }) => (
                                <FormItem className="grid grid-cols-4 items-center gap-4">
                                    <FormLabel className="text-right">Bio</FormLabel>
                                    <FormControl>
                                    <Textarea {...field} className="col-span-3" />
                                    </FormControl>
                                    <FormMessage className="col-span-4 pl-[105px]"/>
                                </FormItem>
                                )}
                            />
                            </div>
                            <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary" disabled={isSubmitting}>Cancel</Button>
                            </DialogClose>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save changes
                            </Button>
                            </DialogFooter>
                        </form>
                        </Form>
                    </DialogContent>
                    </Dialog>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="secondary">Message</Button>
                        <ReviewDialog 
                           sellerId={userId}
                           sellerName={displayName}
                           currentUserId={currentUser.uid}
                           currentUser={currentUser}
                           trigger={<Button>Leave a Review</Button>}
                        />
                    </div>
                )}
              </div>

              <div className="mt-12 space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{displayName}</h1>
                  {userProfile?.verificationStatus === "Verified" && <BadgeCheck className="h-6 w-6 text-primary" />}
                </div>

                <p className="text-muted-foreground">{displayBio}</p>

                <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground pt-2">
                    <div className='flex items-center gap-1'>
                        <Star className='w-4 h-4 text-amber-400 fill-amber-400' />
                        <span className='font-semibold text-foreground'>{userProfile?.rating?.toFixed(1) || 0}</span>
                        ({userProfile?.reviews || 0} reviews)
                    </div>
                    <div className='flex items-center gap-1'>
                        <Users className='w-4 h-4' />
                        <span className='font-semibold text-foreground'>{followerCount}</span>
                        followers
                    </div>
                    <div className='flex items-center gap-1'>
                         <span className='font-semibold text-foreground'>{followingCount}</span>
                        following
                    </div>
                </div>
              </div>
            </div>

            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-none">
                <TabsTrigger value="posts">Posts</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              <TabsContent value="posts" className='p-4 bg-secondary/50'>
                {products && products.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                        {products.map(product => (
                            <ProductPostCard key={product.id} product={product} isOwner={isOwnProfile} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-8">{isOwnProfile ? "You haven't" : `${displayName} hasn't`} posted any items yet.</p>
                )}
              </TabsContent>
              <TabsContent value="reviews" className='p-4 bg-secondary/50'>
                {reviews && reviews.length > 0 ? (
                    <div className="space-y-4">
                        {reviews.map(review => (
                            <ReviewCard key={review.id} review={review} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-8">No reviews yet.</p>
                )}
              </TabsContent>
            </Tabs>
             {isOwnProfile && (
                <div className="p-4 border-t">
                    <Button variant="outline" onClick={handleLogout} className="w-full">
                        <LogOut className="mr-2 h-4 w-4" />
                        Log Out
                    </Button>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    