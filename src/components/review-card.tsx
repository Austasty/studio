
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export interface Review {
  id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerProfilePicture?: string;
  timestamp: {
    seconds: number;
    nanoseconds: number;
  };
}

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  const reviewDate = review.timestamp ? new Date(review.timestamp.seconds * 1000) : new Date();

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar>
            <AvatarImage src={review.reviewerProfilePicture} alt={review.reviewerName} />
            <AvatarFallback>{review.reviewerName?.charAt(0) || 'R'}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{review.reviewerName}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(reviewDate, { addSuffix: true })}
              </p>
            </div>
            <div className="flex items-center gap-1 my-1">{renderStars()}</div>
            <p className="text-sm text-muted-foreground">{review.comment}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

    