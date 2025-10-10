'use client';

import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from './loading';

export default function HomePage() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth) {
      router.push('/home');
    } else {
      router.push('/login');
    }
  }, [auth, router]);

  return <Loading />;
}
