import { type SVGProps } from 'react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      <path d="M12 2v5.5" />
      <path d="M12 17.77V22" />
      <path d="M5.82 15.22l-3.64 2.2" />
      <path d="M18.18 15.22l3.64 2.2" />
      <path d="M2.2 9.27h5.5" />
      <path d="M16.3 9.27H22" />
    </svg>
  ),
};
