import React from 'react'
import {createBrowserRouter, RouterProvider} from "react-router-dom"
import Home from './pages/Home'
import Signup from './pages/Signup'
import Login from './pages/Login'
import VerifyEmail from './pages/VerifyEmail'
import Verify from './pages/Verify'
import Navbar from './components/Navbar'
import ChatButton from './components/ChatButton'
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPassword from './pages/ForgotPassword'
import VerifyOTP from './pages/VerifyOTP'
import ChangePassword from './pages/ChangePassword'
import AuthSuccess from './pages/AuthSuccess'
import MLPrediction from './pages/MLPrediction'
import Profile from './pages/Profile'
import Weather from './pages/Weather'
import { LanguageProvider } from './context/LanguageContext'

const router = createBrowserRouter([
  {
    path:'/',
    element:<><Navbar/><Home/></>
  },
  {
    path:'/signup',
    element:<Signup/>
  },
  {
    path:'/verify',
    element:<VerifyEmail/>
  },
  {
    path:'/verify/:token',
    element:<Verify/>
  },
  {
    path:'/login',
    element:<Login/>
  },
  {
    path:'/auth-success',
    element:<AuthSuccess/>
  },
  {
    path:'/forgot-password',
    element:<ForgotPassword/>
  },
  {
    path:'/verify-otp/:email',
    element:<VerifyOTP/>
  },
  {
    path:'/change-password/:email',
    element:<ChangePassword/>
  },
  {
    path:'/ml-prediction',
    element:<ProtectedRoute><MLPrediction/></ProtectedRoute>
  },
  {
    path:'/weather',
    element:<ProtectedRoute><><Navbar/><Weather/></></ProtectedRoute>
  },
  {
    path:'/profile',
    element:<ProtectedRoute><><Navbar/><Profile/></></ProtectedRoute>
  },
  {
    path:'/profile/:username',
    element:<ProtectedRoute><><Navbar/><Profile/></></ProtectedRoute>
  },
])

const App = () => {
  return (
    <LanguageProvider>
      <div>
        <RouterProvider router={router}/>
        <ChatButton />
      </div>
    </LanguageProvider>
  )
}

export default App
