import React from 'react'
import { AlertCircle } from 'lucide-react'

const VerifyEmail = () => {
  return (
    <div className='relative w-full h-screen overflow-hidden'>
      <div className='min-h-screen flex items-center justify-center bg-green-100 px-4'>
        <div className='bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center space-y-4'>
            <h2 className='text-2xl font-semibold text-green-700 mb-4'>✅ Check Your Email</h2>
            <p className='text-gray-600 text-sm mb-4'>
                We've sent you a verification link to your email address. Please check your inbox and click the verification link to complete your registration.
            </p>
            
            <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6'>
              <div className='flex gap-3 items-start'>
                <AlertCircle className='w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5' />
                <div className='text-left text-sm text-blue-700'>
                  <p className='font-semibold mb-2'>🧪 Development Mode</p>
                  <p className='mb-2'>If you're in test mode (development), check your <strong>server console/terminal</strong> for the verification link and token.</p>
                  <p className='text-xs text-blue-600'>Look for: "EMAIL VERIFICATION TEST MODE"</p>
                </div>
              </div>
            </div>

            <p className='text-gray-500 text-xs mt-4'>
                If you don't see the email, please check your spam or junk folder.
            </p>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
