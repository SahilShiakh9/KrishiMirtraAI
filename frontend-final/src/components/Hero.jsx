import { ArrowRight, Zap, Mic, Camera, Wifi, Phone, Leaf, Droplet, Wind } from 'lucide-react'
import React from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useNavigate } from 'react-router-dom'
import { getData } from '@/context/userContext'

const Hero = () => {
    const {user} = getData()
  const displayName = user?.farmerProfile?.fullName || user?.username
  const navigate = useNavigate()
  return (
    <div className="w-full bg-gradient-to-b from-green-50 via-white to-green-50 overflow-hidden">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center space-y-6 text-center">
           {
            displayName && <h2 className='font-bold text-3xl text-green-800'>🌾 Welcome {displayName}!</h2>
           }
            
            <div className="space-y-4">
              <Badge variant="secondary" className="mb-4 text-green-800 border border-green-300 bg-green-100 hover:bg-green-100">
                <Leaf className="w-3 h-3 mr-2" />
                Smart Farming for Every Farmer
              </Badge>
              <h1 className="text-green-700 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl lg:text-7xl leading-tight">
                AI Farming
                <span className="text-green-900 block">Assistant in Your Language</span>
              </h1>
              <p className="mx-auto max-w-[700px] text-gray-700 text-lg md:text-xl leading-relaxed font-medium">
                Get instant crop advice, disease detection, and smart farming guidance — even in low network areas.
                Speak to your AI in Hindi, Marathi, Tamil, or Telugu.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button onClick={()=>user ? navigate('/') : navigate('/signup')} size="lg" className="h-14 px-10 text-lg bg-green-600 hover:bg-green-700 text-white font-bold">
                Start Smart Farming
                <ArrowRight className="ml-3 h-5 w-5" />
              </Button>
              <Button
                onClick={() => navigate('/', { state: { scrollTo: 'how' } })}
                variant="outline"
                size="lg"
                className="h-14 px-10 text-lg border-2 border-green-600 text-green-700 font-bold hover:bg-green-50"
              >
                Watch How It Works
              </Button>
            </div>

            {/* Trust Line */}
            <div className="pt-8 border-t border-green-200 w-full">
              <p className="text-sm md:text-base text-gray-700 font-semibold">
                ✓ Works Offline  •  ✓ Supports Regional Languages  •  ✓ Voice-Based Support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full bg-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <h2 className="text-center text-3xl md:text-4xl font-bold text-gray-900 mb-16">
            What Makes KrishiMitra AI Special
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="flex flex-col items-center p-8 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200">
              <div className="text-5xl mb-4">🗣️</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Multilingual Voice Assistant</h3>
              <p className="text-gray-700 text-center text-sm leading-relaxed">
                Speak in your regional language and get instant farming advice from our AI.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col items-center p-8 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl border border-yellow-200">
              <div className="text-5xl mb-4">📷</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Crop Disease Detection</h3>
              <p className="text-gray-700 text-center text-sm leading-relaxed">
                Upload a leaf photo and detect diseases instantly with AI-powered analysis.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col items-center p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200">
              <div className="text-5xl mb-4">📶</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Works in Low Network Areas</h3>
              <p className="text-gray-700 text-center text-sm leading-relaxed">
                Offline-first smart farming technology. No internet? No problem.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how" className="w-full bg-green-50 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <h2 className="text-center text-3xl md:text-4xl font-bold text-gray-900 mb-16">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 text-white rounded-full font-bold text-2xl mb-4">1</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sign Up</h3>
              <p className="text-gray-700">Create your account in seconds with just your phone number.</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 text-white rounded-full font-bold text-2xl mb-4">2</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Ask Your Question</h3>
              <p className="text-gray-700">Speak, call, or type your farming question in your language.</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 text-white rounded-full font-bold text-2xl mb-4">3</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Get Instant Help</h3>
              <p className="text-gray-700">Receive expert advice instantly to improve your farming.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;

