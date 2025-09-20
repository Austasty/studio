'use client';

import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import ChatView from '@/components/chat-view';

type ConsultantType = 'relationship' | 'business';

const consultantDetails = {
  relationship: {
    title: 'Relationship Counselor',
    description: 'Get advice on topics like breakups, divorce, and communication.',
    systemPrompt:
      'You are a compassionate and empathetic relationship counselor. Your goal is to provide supportive, non-judgmental advice. Listen carefully to the user\'s situation and guide them through their feelings. Offer actionable steps they can take to navigate their challenges. Your tone should be warm, understanding, and encouraging.',
  },
  business: {
    title: 'Business Strategist',
    description: 'Get advice on business strategy, marketing, and growth.',
    systemPrompt:
      'You are a sharp and experienced business strategist. Your goal is to provide clear, actionable, and insightful advice. Analyze the user\'s business situation and provide concrete strategies. Your tone should be professional, confident, and data-driven. Break down complex topics into easy-to-understand steps.',
  },
};

export default function Home() {
  const [consultant, setConsultant] = useState<ConsultantType | null>(null);

  const handleConsultantChange = (value: string) => {
    setConsultant(value as ConsultantType);
  };

  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-8 flex items-center justify-center gap-2">
        <Icons.logo className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">AI Consultant</h1>
      </header>

      <main>
        {!consultant ? (
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Choose a Consultation Topic</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-muted-foreground">
                Select a topic to begin your confidential chat with one of our AI specialists.
              </p>
              <Select onValueChange={handleConsultantChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a topic..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relationship">Relationship Counseling</SelectItem>
                  <SelectItem value="business">Business Strategy</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        ) : (
          <ChatView
            title={consultantDetails[consultant].title}
            description={consultantDetails[consultant].description}
            systemPrompt={consultantDetails[consultant].systemPrompt}
            onBack={() => setConsultant(null)}
          />
        )}
      </main>
    </div>
  );
}
