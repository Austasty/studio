
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Loading from '@/app/loading';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function EscrowPage() {
  const { productId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const productRef = useMemoFirebase(() => typeof productId === 'string' ? doc(firestore, 'products', productId) : null, [productId, firestore]);
  const { data: product, isLoading: isProductLoading } = useDoc(productRef);
  
  const sellerRef = useMemoFirebase(() => product ? doc(firestore, 'users', product.sellerId) : null, [product, firestore]);
  const { data: seller, isLoading: isSellerLoading } = useDoc(sellerRef);
  
  const handleConfirmPurchase = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to make a purchase.' });
      return;
    }
    if (!product) {
      toast({ variant: 'destructive', title: 'Product Error', description: 'This product could not be found.' });
      return;
    }
    
    setIsSubmitting(true);

    const escrowData = {
      buyerId: user.uid,
      sellerId: product.sellerId,
      productId: product.id,
      amount: product.price,
      status: 'Payment Held',
      createdAt: serverTimestamp(),
    };

    const escrowCollectionRef = collection(firestore, 'escrows');
    addDoc(escrowCollectionRef, escrowData)
      .then(() => {
        toast({
          title: 'Purchase Confirmed!',
          description: 'Payment is now held in escrow. You will be notified when the seller ships the item.',
        });
        router.push('/home');
      })
      .catch((error) => {
        const contextualError = new FirestorePermissionError({
          operation: 'create',
          path: escrowCollectionRef.path,
          requestResourceData: escrowData,
        });
        errorEmitter.emit('permission-error', contextualError);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };
  
  const isLoading = isUserLoading || isProductLoading || isSellerLoading;

  if (isLoading) {
    return <Loading />;
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Product Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>The product you are looking for does not exist or has been removed.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push('/home')} className="w-full">
              Back to Home
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-secondary/50 min-h-screen py-8">
      <div className="container mx-auto max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>Confirm Your Purchase</CardTitle>
            <CardDescription>You are about to purchase this item using our secure escrow service.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-lg border">
                <div className="relative w-24 h-24 rounded-md overflow-hidden">
                    <Image src={product.imageUrls[0]} alt={product.title} fill className="object-cover" />
                </div>
                <div className="flex-1">
                    <p className="font-semibold text-lg">{product.title}</p>
                    <p className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</p>
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="font-semibold">Seller Information</h3>
                <div className="flex items-center gap-3 p-3 rounded-lg border bg-background">
                  <Avatar>
                    <AvatarImage src={seller?.profilePicture} alt={seller?.name} />
                    <AvatarFallback>{seller?.name?.charAt(0) || seller?.email?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-0.5">
                    <div className="flex items-center gap-1">
                      <p className="font-semibold">{seller?.name || seller?.email}</p>
                      {seller?.verificationStatus === 'Verified' && (
                        <BadgeCheck className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">Trusted Seller</p>
                  </div>
                </div>
            </div>
            
            <div className="text-sm text-muted-foreground p-4 border-l-4 border-primary bg-primary/10 rounded-r-lg">
                Your payment will be held securely by TrustMart until you confirm you have received the item as described. This protects both you and the seller.
            </div>

          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleConfirmPurchase} disabled={isSubmitting}>
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
              ) : (
                `Confirm & Pay $${product.price.toFixed(2)}`
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
