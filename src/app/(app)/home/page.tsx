'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, MessageCircle } from 'lucide-react';

const products = [
  {
    id: 1,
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
  },
  {
    id: 2,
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
  },
];

export default function HomePage() {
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
                 <div className="px-4 pt-2">
                    <p className="font-bold text-lg">${item.product.price}</p>
                </div>
              </CardContent>
              <CardFooter className="p-2 border-t">
                <div className="flex w-full gap-2">
                  <Button variant="secondary" className="flex-1">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Message Seller
                  </Button>
                  <Button className="flex-1">Buy Now (Escrow)</Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
