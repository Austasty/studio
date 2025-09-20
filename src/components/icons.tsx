import {type SVGProps} from 'react';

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
      <path d="M16.3 7.7a4 4 0 0 0-2.8-2.8C12.5 4 11.5 4 10.5 5c-2 .9-3.4 2.4-3.4 5.5v.1c0 2 .5 3.3 1.4 4.3" />
      <path d="M7.7 16.3c1.9 1.9 4.2 2.7 6.3 2.7 2.5 0 5-1 6.3-2.7" />
      <path d="M12 22v-2" />
      <path d="M9 15v1" />
      <path d="M15 15v1" />
      <path d="M18.6 13.9c.3.6.4 1.2.4 1.7v.1c0 2.2-1.7 4-4 4" />
      <path d="m2.8 12.5.5 5.5" />
      <path d="m18 18 .5-5.5" />
    </svg>
  ),
};
