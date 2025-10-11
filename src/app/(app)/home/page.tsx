'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, MessageCircle, ThumbsUp, Share2, Heart, Laugh, Angry, Frown, Annoyed, Loader2, UserPlus, Star, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useCollection, useDoc, useFirestore, useMemoFirebase, useStorage } from '@/firebase';
import { collection, doc, query, where, limit, setDoc, serverTimestamp, getDoc, updateDoc, increment, getCountFromServer, addDoc, runTransaction, writeBatch, getDocs, deleteDoc } from 'firebase/firestore';
import { deleteObject, ref } from 'firebase/storage';
import Loading from '@/app/loading';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

const ReactionButton = ({ icon: Icon, color, children, ...props }: any) => (
    <Button variant="ghost" size="icon" className="rounded-full" {...props}>
        <Icon className={cn("w-7 h-7 transition-transform hover:scale-125", color)} />
        {children}
    </Button>
)

function ProductCard({ product }: { product: any }) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useAuth();
  const [liked, setLiked] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const isOwner = user && user.uid === product.sellerId;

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

  const handleDelete = async () => {
    if (!isOwner) return;

    setIsDeleting(true);
    try {
        // Delete images from Firebase Storage
        const imageDeletePromises = product.imageUrls.map((url: string) => {
            const imageRef = ref(storage, url);
            return deleteObject(imageRef);
        });
        await Promise.all(imageDeletePromises);

        // Delete product document from Firestore
        await deleteDoc(doc(firestore, 'products', product.id));

        toast({ title: 'Success', description: 'Product has been deleted.' });
        setIsDeleteDialogOpen(false);
    } catch (error) {
        console.error("Error deleting product:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete product.' });
        setIsDeleting(false);
    }
  };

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
    <>
      <Card className="overflow-hidden">
        <CardHeader className="p-4">
          <div className="flex items-center justify-between">
            <Link href={`/profile/${seller?.id}`} className="flex items-center gap-3 group min-w-0">
              <Avatar>
                <AvatarImage src={seller?.profilePicture} alt={seller?.name} />
                <AvatarFallback>{seller?.name?.charAt(0) || 'S'}</AvatarFallback>
              </Avatar>
              <div className="grid gap-0.5">
                <div className="flex items-center gap-1">
                  <p className="font-semibold group-hover:underline truncate">{seller?.name || 'Seller'}</p>
                  {seller?.verificationStatus === 'Verified' && (
                    <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{product.state}, {product.country}</p>
              </div>
            </Link>
             <div className="flex items-center gap-2">
                {user && user.uid !== product.sellerId && (
                    <Button variant="outline" size="sm" onClick={handleFollow} className="ml-4 shrink-0">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Follow
                    </Button>
                )}
                {isOwner && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreVertical className="h-5 w-5" />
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
                )}
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="px-4 pb-2">
              <p>{product.description}</p>
          </div>
          <div className="relative aspect-[4/3] w-full">
            <Image
              src={product.imageUrls[0]}
              alt={product.title}
              fill
              className="object-cover"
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
            <Button className="flex-1" onClick={() => handleBuyNow(product.id)}>Buy Now (Escrow)</Button>
          </div>
        </CardFooter>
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

function WhoToFollow() {
    const firestore = useFirestore();
    const { user } = useAuth();
    const [usersToFollow, setUsersToFollow] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            if (!user) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            try {
                // 1. Get IDs of users the current user is already following
                const followingRef = collection(firestore, `users/${user.uid}/following`);
                const followingSnap = await getDocs(followingRef);
                const followingIds = followingSnap.docs.map(doc => doc.id);
                const usersToExclude = [user.uid, ...followingIds];

                // 2. Get a list of potential users
                const usersQuery = query(collection(firestore, 'users'), limit(20));
                const usersSnap = await getDocs(usersQuery);
                const potentialUsers = usersSnap.docs
                    .map(doc => ({ id: doc.id, ...doc.data() }))
                    .filter(u => !usersToExclude.includes(u.id));

                setUsersToFollow(potentialUsers.slice(0, 10));

            } catch (error) {
                console.error("Error fetching users to follow:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsers();
    }, [user, firestore]);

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

    if (!usersToFollow || usersToFollow.length === 0) {
        return null;
    }

    return (
        <div className="space-y-3">
            <h2 className="text-lg font-semibold">Who to Follow</h2>
             <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex space-x-4 pb-4">
                    {usersToFollow.map(u => (
                        <Link key={u.id} href={`/profile/${u.id}`} className="block">
                            <Card className="min-w-[140px] hover:bg-accent transition-colors">
                                <CardContent className="p-4 flex flex-col items-center text-center">
                                    <Avatar className="w-16 h-16 mb-2">
                                        <AvatarImage src={u.profilePicture} alt={u.name} />
                                        <AvatarFallback>{u.name?.charAt(0) || 'U'}</AvatarFallback>
                                    </Avatar>
                                    <p className="font-semibold text-sm truncate w-full">{u.name || 'User'}</p>
                                    <p className="text-xs text-muted-foreground truncate w-full">{u.country}</p>
                                    <Button size="sm" className="mt-3 w-full">View Profile</Button>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    )
}

export default function HomePage() {
  const firestore = useFirestore();
  const productsQuery = useMemoFirebase(() => query(collection(firestore, 'products'), limit(20)), [firestore]);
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

    