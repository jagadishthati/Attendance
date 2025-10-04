'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { School, Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="text-center max-w-md w-full">
        <div className="flex justify-center mb-4 sm:mb-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <School className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>
        </div>
        
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
          School Attendance System
        </h1>
        
        <p className="text-sm sm:text-base lg:text-lg text-gray-600 mb-6 sm:mb-8">
          Modern attendance management with WhatsApp notifications
        </p>
        
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin text-blue-600" />
          <span className="text-sm sm:text-base text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    </div>
  );
}
