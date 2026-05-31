import { LogOut, User, Globe } from 'lucide-react'
import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { getData } from '@/context/userContext'
import { useLanguage } from '@/context/LanguageContext'
import axios from 'axios'
import { toast } from 'sonner'

const Navbar = () => {
    const {user, setUser} = getData()
    const { lang, changeLanguage, t } = useLanguage()
    const navigate = useNavigate()
    const accessToken = localStorage.getItem("accessToken")
    const languageLabel = {
      en: 'EN',
      hi: 'हिंदी',
      mr: 'मराठी',
      te: 'తెలుగు',
      ta: 'தமிழ்',
    }[lang] || lang.toUpperCase()
    console.log(user);

    const logoutHandler = async()=>{
        try {
            const res = await axios.post(`http://localhost:8000/user/logout`,{},{
                headers:{
                    Authorization:`Bearer ${accessToken}`
                }
            })
            if(res.data.success){
                setUser(null)
                toast.success(res.data.message)
                localStorage.removeItem('accessToken')
                localStorage.removeItem('krishimitra_token')
                localStorage.removeItem('krishimitra_user')
            }
        } catch (error) {
            console.log(error);
            
        }
    }
    
    return (
        <nav className='p-4 border-b border-green-200 bg-white shadow-sm'>
            <div className='max-w-7xl mx-auto flex justify-between items-center'>
                {/* logo section  */}
                <Link to='/' className='flex gap-2 items-center cursor-pointer hover:opacity-80 transition'>
                    <div className='text-2xl font-bold'>🌾</div>
                    <h1 className='font-bold text-2xl'><span className='text-green-600'>Krishi</span><span className='text-green-800'>Mitra</span> <span className='text-sm text-gray-600'>AI</span></h1>
                </Link>
                <div className='flex gap-8 items-center'>
                    <ul className='flex gap-8 items-center text-base font-semibold text-gray-700'>
                        <li><Link to='/' state={{ scrollTo: 'features' }} className='hover:text-green-600 transition'>{t('features')}</Link></li>
                        {user && <li><Link to='/weather' className='hover:text-green-600 transition'>{t('weather')}</Link></li>}
                        <li><Link to='/' state={{ scrollTo: 'farmers' }} className='hover:text-green-600 transition'>{t('for_farmers')}</Link></li>
                        {user && <li><Link to='/ml-prediction' className='hover:text-green-600 transition'>{t('ai_detection')}</Link></li>}
                        <li><a href='#contact' className='hover:text-green-600 transition'>{t('contact')}</a></li>
                        <li>
                            <DropdownMenu>
                                <DropdownMenuTrigger className='flex items-center gap-1 hover:text-green-600 cursor-pointer transition'>
                                    <Globe className='h-4 w-4' />
                                    {languageLabel}
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => changeLanguage('en')}>English</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => changeLanguage('hi')}>हिंदी (Hindi)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => changeLanguage('mr')}>मराठी (Marathi)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => changeLanguage('te')}>తెలుగు (Telugu)</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => changeLanguage('ta')}>தமிழ் (Tamil)</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </li>
                        {
                            user ? <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <Avatar>
                                        <AvatarImage src={user?.avatar} />
                                        <AvatarFallback>CN</AvatarFallback>
                                    </Avatar>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => navigate('/profile')}>
                                        <User/>Profile
                                    </DropdownMenuItem>
                                   <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={logoutHandler} ><LogOut/>Logout</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu> : <Link to={'/login'}><li className='text-green-600 font-bold hover:text-green-700 transition'>{t('login')}</li></Link>
                        }
                    </ul>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
