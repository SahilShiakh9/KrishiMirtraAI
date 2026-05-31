import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'sonner'
import {
  CheckCircle2,
  Droplet,
  Languages,
  Leaf,
  Loader2,
  MapPin,
  Phone,
  Save,
  Sprout,
  Tractor,
  User,
} from 'lucide-react'
import { getData } from '@/context/userContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyProfile = {
  fullName: '',
  phone: '',
  village: '',
  district: '',
  state: '',
  pincode: '',
  primaryCrops: [],
  farmSize: '',
  farmSizeUnit: 'acre',
  yearsFarming: '',
  irrigationType: '',
  soilType: '',
  farmingType: '',
  preferredLanguage: 'en',
  seasonGoal: '',
}

const languageLabels = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  te: 'Telugu',
  ta: 'Tamil',
}

const neutral = (value, fallback = 'Not added') => value || fallback

const Profile = () => {
  const { user, setUser } = getData()
  const navigate = useNavigate()
  const [isSaving, setIsSaving] = useState(false)

  const initialProfile = useMemo(
    () => ({
      ...emptyProfile,
      ...(user?.farmerProfile || {}),
      primaryCrops: user?.farmerProfile?.primaryCrops || [],
    }),
    [user]
  )

  const [form, setForm] = useState({
    ...initialProfile,
    primaryCrops: initialProfile.primaryCrops.join(', '),
  })

  const location = [initialProfile.village, initialProfile.district, initialProfile.state]
    .filter(Boolean)
    .join(', ')

  const aiContext = [
    initialProfile.primaryCrops.length ? `Crops: ${initialProfile.primaryCrops.join(', ')}` : '',
    location ? `Region: ${location}` : '',
    initialProfile.irrigationType ? `Irrigation: ${initialProfile.irrigationType}` : '',
    initialProfile.soilType ? `Soil: ${initialProfile.soilType}` : '',
  ].filter(Boolean)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }

    const token = localStorage.getItem('accessToken') || localStorage.getItem('krishimitra_token')
    const payload = {
      ...form,
      primaryCrops: form.primaryCrops
        .split(',')
        .map((crop) => crop.trim())
        .filter(Boolean),
    }

    try {
      setIsSaving(true)
      const res = await axios.put('http://localhost:8000/user/profile', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (res.data.success) {
        setUser(res.data.user)
        localStorage.setItem('krishimitra_user', JSON.stringify(res.data.user))
        toast.success(res.data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Profile save failed')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-green-50 via-white to-green-50">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold text-green-700">Farmer Profile</p>
            <h1 className="text-3xl md:text-4xl font-black text-green-950">
              {user?.profileCompleted ? 'Your farm profile' : 'Complete your farm profile'}
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-bold text-green-800 shadow-sm">
            <CheckCircle2 size={16} />
            {user?.profileCompleted ? 'AI advice personalized' : 'Required for better AI advice'}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-green-200 bg-white shadow-xl">
          <div className="bg-gradient-to-r from-green-200 via-green-100 to-yellow-50 px-6 py-8 md:px-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-green-700 text-2xl font-black text-white shadow-lg">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="profile" className="h-full w-full object-cover" />
                  ) : (
                    (user?.username || 'F').slice(0, 1).toUpperCase()
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-green-950">
                    {neutral(initialProfile.fullName || user?.username, 'Name not added')}
                  </h2>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-green-800">
                    <MapPin size={14} />
                    {neutral(location, 'Location not added')}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-green-200 bg-white/80 px-4 py-3 text-sm font-semibold text-green-900">
                {aiContext.length ? aiContext.join(' | ') : 'Farm details not added'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 md:p-10 lg:grid-cols-3">
            <form onSubmit={saveProfile} className="lg:col-span-2 space-y-6">
              <section className="rounded-xl border border-green-100 bg-green-50 p-5">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-green-950">
                  <User size={18} /> Basic details
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>Full name *</Label>
                    <Input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Your full name" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone</Label>
                    <Input name="phone" value={form.phone} onChange={handleChange} placeholder="Mobile number" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Village / City *</Label>
                    <Input name="village" value={form.village} onChange={handleChange} placeholder="Village or city" />
                  </div>
                  <div className="grid gap-2">
                    <Label>District *</Label>
                    <Input name="district" value={form.district} onChange={handleChange} placeholder="District" />
                  </div>
                  <div className="grid gap-2">
                    <Label>State *</Label>
                    <Input name="state" value={form.state} onChange={handleChange} placeholder="State" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Pincode</Label>
                    <Input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Pincode" />
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-green-100 bg-white p-5">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-green-950">
                  <Tractor size={18} /> Farm details
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2 md:col-span-2">
                    <Label>Main crops *</Label>
                    <Input name="primaryCrops" value={form.primaryCrops} onChange={handleChange} placeholder="Onion, cotton, soybean" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Farm size *</Label>
                    <Input name="farmSize" value={form.farmSize} onChange={handleChange} placeholder="Example: 3" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Unit</Label>
                    <select name="farmSizeUnit" value={form.farmSizeUnit} onChange={handleChange} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="acre">Acre</option>
                      <option value="hectare">Hectare</option>
                      <option value="bigha">Bigha</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Years farming</Label>
                    <Input name="yearsFarming" value={form.yearsFarming} onChange={handleChange} placeholder="Example: 8" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Irrigation type *</Label>
                    <select name="irrigationType" value={form.irrigationType} onChange={handleChange} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="">Select irrigation</option>
                      <option value="Drip irrigation">Drip irrigation</option>
                      <option value="Sprinkler">Sprinkler</option>
                      <option value="Canal">Canal</option>
                      <option value="Borewell">Borewell</option>
                      <option value="Rainfed">Rainfed</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Soil type</Label>
                    <select name="soilType" value={form.soilType} onChange={handleChange} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="">Select soil</option>
                      <option value="Black soil">Black soil</option>
                      <option value="Red soil">Red soil</option>
                      <option value="Alluvial soil">Alluvial soil</option>
                      <option value="Sandy soil">Sandy soil</option>
                      <option value="Clay soil">Clay soil</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Farming type</Label>
                    <select name="farmingType" value={form.farmingType} onChange={handleChange} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="">Select type</option>
                      <option value="Conventional">Conventional</option>
                      <option value="Organic">Organic</option>
                      <option value="Natural farming">Natural farming</option>
                      <option value="Mixed farming">Mixed farming</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Preferred language</Label>
                    <select name="preferredLanguage" value={form.preferredLanguage} onChange={handleChange} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="mr">Marathi</option>
                      <option value="te">Telugu</option>
                      <option value="ta">Tamil</option>
                    </select>
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <Label>Current season goal</Label>
                    <Input name="seasonGoal" value={form.seasonGoal} onChange={handleChange} placeholder="Example: Improve onion yield and reduce pest damage" />
                  </div>
                </div>
              </section>

              <Button disabled={isSaving} className="bg-green-600 hover:bg-green-700">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save farmer profile
              </Button>
            </form>

            <aside className="space-y-6">
              <section className="rounded-xl border border-green-100 bg-white p-5">
                <h3 className="mb-4 text-lg font-black text-green-950">AI advice context</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-2 text-green-800"><Sprout size={16} /> {initialProfile.primaryCrops.length ? initialProfile.primaryCrops.join(', ') : 'Crops not added'}</div>
                  <div className="flex gap-2 text-green-800"><MapPin size={16} /> {neutral(location, 'Region not added')}</div>
                  <div className="flex gap-2 text-green-800"><Droplet size={16} /> {neutral(initialProfile.irrigationType, 'Irrigation not added')}</div>
                  <div className="flex gap-2 text-green-800"><Leaf size={16} /> {neutral(initialProfile.soilType, 'Soil type not added')}</div>
                  <div className="flex gap-2 text-green-800"><Languages size={16} /> {languageLabels[initialProfile.preferredLanguage] || 'Language not added'}</div>
                  <div className="flex gap-2 text-green-800"><Phone size={16} /> {neutral(initialProfile.phone, 'Phone not added')}</div>
                </div>
              </section>

              <section className="rounded-xl border border-green-100 bg-green-50 p-5">
                <h3 className="mb-3 text-lg font-black text-green-950">Recent activity</h3>
                <p className="text-sm font-semibold text-green-800">No recent activity yet.</p>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
