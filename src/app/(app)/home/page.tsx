
'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, MessageCircle, ThumbsUp, Share2, Heart, Laugh, Angry, Frown, Annoyed } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const products = [
  {
    id: "prod1",
    seller: {
      name: 'Jane Doe',
      avatarUrl: 'https://picsum.photos/seed/1/40/40',
      isVerified: true,
    },
    product: {
      name: 'Vintage Leather Jacket',
      price: 75,
      location: 'New York, NY',
      imageUrl: 'https://picsum.photos/seed/p1/600/400',
      imageHint: 'leather jacket'
    },
    stats: {
        likes: 12,
        comments: 4
    }
  },
  {
    id: "prod2",
    seller: {
      name: 'John Smith',
      avatarUrl: 'https://picsum.photos/seed/2/40/40',
      isVerified: false,
    },
    product: {
      name: 'Modern Bookshelf',
      price: 120,
      location: 'San Francisco, CA',
      imageUrl: 'https://picsum.photos/seed/p2/600/400',
      imageHint: 'bookshelf'
    },
     stats: {
        likes: 3,
        comments: 1
    }
  },
];


const ReactionButton = ({ icon: Icon, color, children, ...props }: any) => (
    <Button variant="ghost" size="icon" className="rounded-full" {...props}>
        <Icon className={cn("w-7 h-7 transition-transform hover:scale-125", color)} />
        {children}
    </Button>
)

export default function HomePage() {
  const { toast } = useToast();
  const router = useRouter();
  const [liked, setLiked] = useState<string | null>(null);

  const handleFeatureComingSoon = () => {
    toast({
      title: 'Feature Coming Soon',
      description: 'This functionality is under development.',
    });
  };
  
  const handleBuyNow = (productId: string) => {
    router.push(`/escrow/${productId}`);
  }

  return (
    <div className="bg-secondary/50 min-h-screen">
      <div className="container mx-auto max-w-2xl py-4">
        <div className="space-y-4">
          {products.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardHeader className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={item.seller.avatarUrl} alt={item.seller.name} />
                    <AvatarFallback>{item.seller.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-0.5">
                    <div className="flex items-center gap-1">
                      <p className="font-semibold">{item.seller.name}</p>
                      {item.seller.isVerified && (
                        <BadgeCheck className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{item.product.location}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="px-4 pb-2">
                    <p>{item.product.name}</p>
                </div>
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    data-ai-hint={item.product.imageHint}
                  />
                </div>
                 <div className="flex justify-between items-center px-4 pt-2 text-xs text-muted-foreground">
                    <div>{item.stats.likes} Likes</div>
                    <div>{item.stats.comments} Comments</div>
                 </div>
              </CardContent>
               <div className="p-2 border-t border-b flex justify-around">
                  <Popover>
                    <PopoverTrigger asChild>
                         <Button variant="ghost" className="flex-1" onClick={() => setLiked(liked === item.id ? null : item.id)}>
                            <ThumbsUp className={cn("mr-2 h-5 w-5", liked === item.id && "text-primary fill-primary")} />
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
                  <Button variant="secondary" className="flex-1" onClick={handleFeatureComingSoon}>
                    Message Seller
                  </Button>
                  <Button className="flex-1" onClick={() => handleBuyNow(item.id)}>Buy Now (Escrow)</Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
