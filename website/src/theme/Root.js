import React from 'react';
import ConsentBanner from '@site/src/components/Consent';

export default function Root({ children }) {
  return (
    <>
      {children}
      <ConsentBanner />
    </>
  );
}
