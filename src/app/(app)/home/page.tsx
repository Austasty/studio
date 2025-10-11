
'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, MessageCircle, ThumbsUp, Share2, Heart, Laugh, Angry, Frown, Annoyed, Loader2, UserPlus, Star } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, doc, query, where, limit, setDoc, serverTimestamp, getDoc, updateDoc, increment, getCountFromServer, addDoc, runTransaction, writeBatch } from 'firebase/firestore';
import Loading from '@/app/loading';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const ReactionButton = ({ icon: Icon, color, children, ...props }: any) => (
    <Button variant="ghost" size="icon" className="rounded-full" {...props}>
        <Icon className={cn("w-7 h-7 transition-transform hover:scale-125", color)} />
        {children}
    </Button>
)

function ReviewDialog({ seller, sellerId, trigger }: { seller: any, sellerId: string, trigger: React.ReactNode }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user: currentUser, isUserLoading } = useUser();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const handleSubmitReview = async () => {
        if (!currentUser || !seller) {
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
        if (currentUser.uid === sellerId) {
             toast({ variant: 'destructive', title: 'Error', description: 'You cannot review yourself.' });
            return;
        }

        setIsSubmitting(true);

        const reviewsRef = collection(firestore, 'reviews');
        const sellerRef = doc(firestore, 'users', sellerId);

        try {
            // Use a transaction to update review and user rating atomically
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
                    reviewerId: currentUser.uid,
                    reviewerName: currentUser.displayName || 'Anonymous',
                    reviewerProfilePicture: currentUser.photoURL || '',
                    rating,
                    comment,
                    timestamp: serverTimestamp(),
                });
            });

            toast({
                title: 'Review Submitted!',
                description: `Thank you for your feedback on ${seller.name}.`,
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
                    <DialogTitle>Leave a review for {seller?.name || 'this seller'}</DialogTitle>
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
                            placeholder="Share your experience with this seller..."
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


function ProductCard({ product }: { product: any }) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useAuth();
  const [liked, setLiked] = useState<string | null>(null);

  const sellerRef = useMemoFirebase(() => doc(firestore, 'users', product.sellerId), [firestore, product.sellerId]);
  const { data: seller, isLoading: isSellerLoading } = useDoc(sellerRef);

  const handleFeatureComingSoon = () => {
    toast({
      title: 'Feature Coming Soon',
      description: 'This functionality is under development.',
    });
  };
  
  const handleBuyNow = (productId: string) => {
    router.push(`/escrow/${productId}`);
  }

  const handleFollow = async () => {
    if (!user || !seller) return;
    if (user.uid === seller.id) {
        toast({ variant: 'destructive', title: 'Error', description: 'You cannot follow yourself.' });
        return;
    }
    
    const currentUserFollowingRef = doc(firestore, `users/${user.uid}/following`, seller.id);
    const targetUserFollowersRef = doc(firestore, `users/${seller.id}/followers`, user.uid);
    
    const batch = writeBatch(firestore);

    try {
        const docSnap = await getDoc(currentUserFollowingRef);
        if (docSnap.exists()) {
            toast({ title: 'Already Following', description: `You are already following ${seller.name || 'this user'}.` });
        } else {
            batch.set(currentUserFollowingRef, { followedAt: serverTimestamp() });
            batch.set(targetUserFollowersRef, { followedAt: serverTimestamp() });
            
            const currentUserDocRef = doc(firestore, 'users', user.uid);
            const sellerUserDocRef = doc(firestore, 'users', seller.id);
            batch.update(currentUserDocRef, { following: increment(1) });
            batch.update(sellerUserDocRef, { followers: increment(1) });

            await batch.commit();

            toast({ title: 'Followed!', description: `You are now following ${seller.name || 'this user'}.` });
        }
    } catch (error: any) {
        const contextualError = new FirestorePermissionError({
            operation: 'write',
            path: currentUserFollowingRef.path,
            requestResourceData: { followedAt: 'serverTimestamp' },
        });
        errorEmitter.emit('permission-error', contextualError);
    }
  }

  if (isSellerLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="p-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback><Loader2 className="animate-spin" /></AvatarFallback>
            </Avatar>
            <div className="grid gap-0.5">
              <div className="h-5 w-24 bg-muted rounded-md animate-pulse"></div>
              <div className="h-4 w-16 bg-muted rounded-md animate-pulse"></div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative aspect-[4/3] w-full bg-muted animate-pulse"></div>
        </CardContent>
        <CardFooter className="p-2">
            <div className="h-10 w-full bg-muted rounded-md animate-pulse"></div>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={seller?.profilePicture} alt={seller?.name} />
              <AvatarFallback>{seller?.name?.charAt(0) || 'S'}</AvatarFallback>
            </Avatar>
            <div className="grid gap-0.5">
              <div className="flex items-center gap-1">
                <p className="font-semibold">{seller?.name || 'Seller'}</p>
                {seller?.verificationStatus === 'Verified' && (
                  <BadgeCheck className="h-4 w-4 text-primary" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{product.state}, {product.country}</p>
            </div>
          </div>
           {user && user.uid !== seller?.id && (
              <Button variant="outline" size="sm" onClick={handleFollow}>
                <UserPlus className="mr-2 h-4 w-4" />
                Follow
              </Button>
            )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="px-4 pb-2">
            <p>{product.title}</p>
        </div>
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={product.imageUrls[0]}
            alt={product.title}
            fill
            className="object-cover"
            data-ai-hint="product image"
          />
        </div>
         <div className="flex justify-between items-center px-4 pt-2 text-xs text-muted-foreground">
            <div>{product.likes || 0} Likes</div>
            <div>{product.comments || 0} Comments</div>
         </div>
      </CardContent>
       <div className="p-2 border-t border-b flex justify-around">
          <Popover>
            <PopoverTrigger asChild>
                 <Button variant="ghost" className="flex-1" onClick={() => setLiked(liked === product.id ? null : product.id)}>
                    <ThumbsUp className={cn("mr-2 h-5 w-5", liked === product.id && "text-primary fill-primary")} />
                   Like
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-1 rounded-full">
                <div className="flex items-center gap-1">
                    <ReactionButton icon={ThumbsUp} color="text-primary" onClick={handleFeatureComingSoon}/>
                    <ReactionButton icon={Heart} color="text-red-500" onClick={handleFeatureComingSoon}/>
                    <ReactionButton icon={Laugh} color="text-yellow-500" onClick={handleFeatureComingSoon}/>
                    <ReactionButton icon={Annoyed} color="text-orange-500" onClick={handleFeatureComingSoon}/>
                    <ReactionButton icon={Frown} color="text-yellow-500" onClick={handleFeatureComingSoon}/>
                    <ReactionButton icon={Angry} color="text-red-700" onClick={handleFeatureComingSoon}/>
                </div>
            </PopoverContent>
          </Popover>

          <Button variant="ghost" className="flex-1" onClick={handleFeatureComingSoon}>
            <MessageCircle className="mr-2 h-5 w-5" />
            Comment
          </Button>
          <Button variant="ghost" className="flex-1" onClick={handleFeatureComingSoon}>
            <Share2 className="mr-2 h-5 w-5" />
            Share
          </Button>
       </div>
      <CardFooter className="p-2">
        <div className="flex w-full gap-2">
           <Button variant="secondary" className="flex-1" onClick={handleFeatureComingSoon}>Message Seller</Button>
          <ReviewDialog 
            seller={seller}
            sellerId={product.sellerId}
            trigger={<Button variant="secondary" className="flex-1">Leave a Review</Button>}
          />
          <Button className="flex-1" onClick={() => handleBuyNow(product.id)}>Buy Now (Escrow)</Button>
        </div>
      </CardFooter>
    </Card>
  );
}

function WhoToFollow() {
    const firestore = useFirestore();
    const { user } = useAuth();
    
    const usersQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
          collection(firestore, 'users'), 
          limit(10)
        );
    }, [firestore, user]);

    const { data: users, isLoading } = useCollection(usersQuery);

    const filteredUsers = users?.filter(u => u.id !== user?.uid);

    if (isLoading) {
        return (
            <div className="space-y-2">
                 <div className="h-5 w-32 bg-muted rounded animate-pulse"></div>
                 <div className="flex space-x-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="min-w-[140px] h-[160px] bg-muted rounded-lg animate-pulse"></div>
                    ))}
                 </div>
            </div>
        )
    }

    if (!filteredUsers || filteredUsers.length === 0) {
        return null; // Don't render the component if there's no one to suggest
    }

    return (
        <div className="space-y-3">
            <h2 className="text-lg font-semibold">Who to Follow</h2>
             <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex space-x-4 pb-4">
                    {filteredUsers.map(u => (
                        <Card key={u.id} className="min-w-[140px]">
                            <CardContent className="p-4 flex flex-col items-center text-center">
                                <Avatar className="w-16 h-16 mb-2">
                                    <AvatarImage src={u.profilePicture} alt={u.name} />
                                    <AvatarFallback>{u.name?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <p className="font-semibold text-sm truncate w-full">{u.name || 'User'}</p>
                                <p className="text-xs text-muted-foreground truncate w-full">{u.country}</p>
                                <Button size="sm" className="mt-3 w-full">Follow</Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    )
}

export default function HomePage() {
  const firestore = useFirestore();
  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: products, isLoading } = useCollection(productsQuery);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="bg-secondary/50 min-h-screen">
      <div className="container mx-auto max-w-2xl py-4">
        <div className="space-y-4">
          <WhoToFollow />
          {products && products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">No products have been listed yet. Be the first!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

    