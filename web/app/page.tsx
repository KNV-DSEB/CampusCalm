'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = api.getToken();
    if (token) {
      // Check if onboarding is completed
      api.getProfile()
        .then(profile => {
          if (profile.onboarding_completed) {
            router.push('/dashboard');
          } else {
            router.push('/onboarding');
          }
        })
        .catch(() => {
          router.push('/auth/login');
        });
    } else {
      // Show splash for 2 seconds then go to login
      setTimeout(() => {
        router.push('/auth/login');
      }, 2500);
    }
  }, [router]);

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #E8F5E9 0%, #E3F2FD 50%, #F3E5F5 100%)',
      padding: '20px',
    }}>
      <div className="breathing" style={{ fontSize: '80px', marginBottom: '24px' }}>
        🌿
      </div>

      <h1 style={{
        fontSize: '36px',
        fontWeight: 700,
        background: 'linear-gradient(135deg, #4ECDC4, #6C9BCF)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '12px',
      }}>
        CampusCalm
      </h1>

      <p style={{
        fontSize: '16px',
        color: '#525252',
        textAlign: 'center',
        maxWidth: '280px',
        fontWeight: 500,
      }}>
        Your 24/7 Mental Health Companion for University Life
      </p>

      <div style={{ marginTop: '48px' }}>
        <div className="spinner"></div>
      </div>
    </main>
  );
}
