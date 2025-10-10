
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { BadgeCheck, Camera, Star, PlusCircle, Edit } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';


const products = [
  {
    id: 1,
    name: 'Vintage Leather Jacket',
    price: 75,
    imageUrl: 'https://picsum.photos/seed/p1/600/400',
    imageHint: 'leather jacket'
  },
  {
    id: 3,
    name: 'Old Camera',
    price: 250,
    imageUrl: 'https://picsum.photos/seed/p3/600/400',
    imageHint: 'camera'
  },
];

const profileFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  bio: z.string().max(160, { message: 'Bio must not be longer than 160 characters.' }).optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [user, setUser] = useState({
    name: 'Jane Doe',
    isVerified: true,
    avatarUrl: 'https://picsum.photos/seed/1/128/128',
    coverUrl: 'https://picsum.photos/seed/cover1/1200/400',
    bio: 'Selling some of my favorite finds. Hope you like them!',
    rating: 4.8,
    reviews: 125,
    followers: 1200,
    following: 340,
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user.name,
      bio: user.bio,
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    setUser(prevUser => ({
        ...prevUser,
        name: data.name,
        bio: data.bio || '',
    }));
    toast({
      title: 'Profile Updated',
      description: 'Your profile has been successfully updated.',
    });
    setIsEditDialogOpen(false);
  };

  const handleFeatureComingSoon = () => {
    toast({
      title: 'Feature Coming Soon',
      description: 'This functionality is under development.',
    });
  };


  return (
    <div className="bg-secondary/50 min-h-full">
      <div className="container mx-auto max-w-2xl">
        <Card className="overflow-hidden -mt-4 sm:mt-0 rounded-none sm:rounded-xl sm:shadow-md">
          <CardContent className="p-0">
            <div className="relative h-48 w-full">
              <Image
                src={user.coverUrl}
                alt="Cover photo"
                fill
                className="object-cover"
                data-ai-hint="abstract background"
              />
              <div className="absolute bottom-4 right-4">
                  <Button variant="secondary" size="sm" onClick={handleFeatureComingSoon}>
                      <Camera className="mr-2 h-4 w-4" />
                      Edit cover
                  </Button>
              </div>
            </div>
            <div className="p-4 relative">
              <div className="absolute -top-16 left-4">
                <Avatar className="w-32 h-32 border-4 border-card">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={handleFeatureComingSoon}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add to Story
                </Button>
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
                             <Button type="button" variant="secondary">Cancel</Button>
                          </DialogClose>
                          <Button type="submit">Save changes</Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-12 space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{user.name}</h1>
                  {user.isVerified && <BadgeCheck className="h-6 w-6 text-primary" />}
                </div>

                <p className="text-muted-foreground">{user.bio}</p>

                <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                    <div className='flex items-center gap-1'>
                        <Star className='w-4 h-4 text-amber-400 fill-amber-400' />
                        <span className='font-semibold text-foreground'>{user.rating}</span>
                        ({user.reviews} reviews)
                    </div>
                    <span><span className='font-semibold text-foreground'>{user.followers}</span> followers</span>
                    <span><span className='font-semibold text-foreground'>{user.following}</span> following</span>
                </div>
              </div>
            </div>

            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-none">
                <TabsTrigger value="posts">Posts</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              <TabsContent value="posts" className='p-4 bg-secondary/50'>
                <div className="grid grid-cols-2 gap-4">
                    {products.map(product => (
                        <Card key={product.id}>
                            <Image src={product.imageUrl} alt={product.name} width={400} height={300} className='aspect-[4/3] object-cover rounded-t-lg' data-ai-hint={product.imageHint} />
                            <div className='p-2'>
                                <p className='font-semibold'>{product.name}</p>
                                <p className='text-sm text-primary font-bold'>${product.price}</p>
                            </div>
                        </Card>
                    ))}
                </div>
              </TabsContent>
              <TabsContent value="reviews" className='p-4 bg-secondary/50'>
                <p className="text-center text-muted-foreground">No reviews yet.</p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    