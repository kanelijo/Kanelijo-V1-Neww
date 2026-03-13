import React from 'react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
      {/* Background subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-tr from-orange-50/20 via-white to-gray-50/20 pointer-events-none" />
      
      <div className="relative flex flex-col items-center">
        {/* Modern high-end loader */}
        <div className="relative w-20 h-20 mb-6">
          {/* Animated concentric circles */}
          <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-[#E83A30] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin duration-700" />
          
          {/* Inner pulse */}
          <div className="absolute inset-4 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-full opacity-20 animate-pulse" />
          
          {/* Centered Logo/Brand Icon Mark (Minimalist) */}
          <div className="absolute inset-6 bg-white rounded-lg shadow-sm flex items-center justify-center">
             <div className="w-2 h-2 bg-[#E83A30] rounded-full animate-bounce" />
          </div>
        </div>

        {/* Branded Text */}
        <div className="flex flex-col items-center">
          <span className="text-xl font-black text-gray-900 tracking-tight">
            Kanelijo
          </span>
          <div className="mt-2 flex items-center gap-1">
             <div className="w-1 h-1 bg-gray-300 rounded-full animate-[bounce_1s_infinite_100ms]" />
             <div className="w-1 h-1 bg-gray-300 rounded-full animate-[bounce_1s_infinite_200ms]" />
             <div className="w-1 h-1 bg-gray-300 rounded-full animate-[bounce_1s_infinite_300ms]" />
          </div>
        </div>
      </div>
      
      {/* Top progress bar (Elite feel) */}
      <div className="absolute top-0 left-0 right-0 h-1 overflow-hidden bg-gray-50">
        <div className="h-full bg-gradient-to-r from-[#E83A30] via-[#F0994E] to-[#E83A30] w-[40%] animate-loading-bar" />
      </div>
    </div>
  );
}
