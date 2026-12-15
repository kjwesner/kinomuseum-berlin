interface RedStrokeProps {
  variant?: 'hero' | 'section' | 'short';
  className?: string;
}

/**
 * Unregelmäßiger kinoroter Druck-/Pinselstrich (#A32328)
 * nach gestalterischem Vorbild des Referenzbildes.
 */
export function RedStroke({ variant = 'hero', className = '' }: RedStrokeProps) {
  if (variant === 'short') {
    return (
      <svg
        className={`red-stroke red-stroke--short ${className}`}
        viewBox="0 0 110 10"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M2 6.4C24 4.2 58 3.6 86 4.7C96 5.1 103 4.8 108 4.2C101 6.8 68 8.3 29 8.1C16 8.0 7 7.6 2 6.4Z"
          fill="#A32328"
        />
      </svg>
    );
  }

  if (variant === 'section') {
    return (
      <svg
        className={`red-stroke red-stroke--section ${className}`}
        viewBox="0 0 180 12"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M1 7.6C38 4.5 92 3.1 142 4.6C159 5.1 171 5.6 179 4.2C167 7.9 116 9.9 54 9.6C28 9.5 11 9.1 1 7.6Z"
          fill="#A32328"
        />
      </svg>
    );
  }

  return (
    <svg
      className={`red-stroke red-stroke--hero ${className}`}
      viewBox="0 0 380 16"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M2 10.8C58 6.4 136 4.1 224 4.8C289 5.3 336 6.2 378 3.9C356 8.4 294 11.7 204 12.6C124 13.4 48 13.8 2 10.8Z"
        fill="#A32328"
      />
      <path
        d="M18 13.2C84 11.4 178 10.3 266 10.9C298 11.1 324 10.6 346 9.4C316 12.6 238 14.5 138 14.8C82 14.9 42 14.4 18 13.2Z"
        fill="#A32328"
        opacity="0.7"
      />
    </svg>
  );
}
