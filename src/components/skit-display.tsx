'use client';

interface SkitDisplayProps {
  skit: string;
}

export default function SkitDisplay({ skit }: SkitDisplayProps) {
  // Simple formatting: replace newlines with <br> tags
  const formattedSkit = skit.split('\n').map((line, index) => (
    <span key={index}>
      {line}
      <br />
    </span>
  ));

  return (
    <div className="whitespace-pre-wrap rounded-md bg-secondary p-4 font-mono text-sm text-secondary-foreground">
      {formattedSkit}
    </div>
  );
}
