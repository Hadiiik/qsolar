// components/RegisterSW.tsx
"use client";

import Script from "next/script";

export default function RegisterSW() {
  return (
    <Script id="register-sw" strategy="afterInteractive">
      {`
        if ('serviceWorker' in navigator) {
          window.addEventListener('load', function() {
            navigator.serviceWorker.register('/sw.js')
              .then(registration => {
                console.log('QSolar SW registered:', registration.scope);
                
                // تفعيل فوري للنسخة الجديدة
                if (registration.waiting) {
                  registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                }
                
                registration.onupdatefound = () => {
                  const installingWorker = registration.installing;
                  installingWorker.onstatechange = () => {
                    if (installingWorker.state === 'installed') {
                      if (navigator.serviceWorker.controller) {
                        console.log('New content available');
                      }
                    }
                  };
                };
              })
              .catch(error => console.error('SW registration failed:', error));
          });
        }
      `}
    </Script>
  );
}
