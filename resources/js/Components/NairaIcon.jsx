import React from 'react';

const NairaIcon = ({ className = "h-5 w-5", ...props }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* Naira symbol (₦) */}
      <path d="M6 4v16" />
      <path d="M18 4v16" />
      <path d="M6 4l12 16" />
      <path d="M4 9h16" />
      <path d="M4 15h16" />
    </svg>
  );
};

export default NairaIcon;
