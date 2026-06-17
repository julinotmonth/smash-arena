import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Lock, Phone, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'
import { authAPI } from '../../services/authService'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import PageWrapper from '../../components/layout/PageWrapper'
import { cn } from '../../utils/cn'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().regex(/^08[0-9]{8,11}$/, 'Format HP tidak valid (08...)'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .regex(/[0-9]/, 'Password harus mengandung angka')
    .regex(/[A-Z]/, 'Password harus mengandung huruf besar'),
  confirmPassword: z.string(),
  terms: z.literal(true, { errorMap: () => ({ message: 'Anda harus menyetujui S&K' }) }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi password tidak cocok",
  path: ["confirmPassword"],
})

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: 'Lemah', color: 'bg-red-500' })

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const passwordVal = watch('password', '')

  useEffect(() => {
    // Simple password strength calculator
    let score = 0
    if (passwordVal.length > 0) score += 1
    if (passwordVal.length >= 8) score += 1
    if (/[A-Z]/.test(passwordVal)) score += 1
    if (/[0-9]/.test(passwordVal)) score += 1
    if (/[^A-Za-z0-9]/.test(passwordVal)) score += 1

    if (score === 0) setPasswordStrength({ score: 0, label: '', color: 'bg-bg-elevated' })
    else if (score <= 2) setPasswordStrength({ score: 1, label: 'Lemah', color: 'bg-red-500' })
    else if (score === 3) setPasswordStrength({ score: 2, label: 'Cukup', color: 'bg-orange-500' })
    else if (score === 4) setPasswordStrength({ score: 3, label: 'Kuat', color: 'bg-yellow-500' })
    else setPasswordStrength({ score: 4, label: 'Sangat Kuat', color: 'bg-green-500' })
  }, [passwordVal])

  const onSubmit = async (data) => {
    try {
      const response = await authAPI.register(data)
      const { user, token } = response.data
      login(user, token)
      toast.success('Pendaftaran berhasil!')
      navigate('/')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal mendaftar. Silakan coba lagi.')
    }
  }

  return (
    <PageWrapper className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative court-pattern">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl w-full grid md:grid-cols-5 glass-strong rounded-3xl shadow-2xl overflow-hidden z-10">
        
        {/* Left Side - Brand/Illustration */}
        <div className="hidden md:flex flex-col justify-between col-span-2 bg-bg-surface border-r border-border p-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 mb-8 group cursor-pointer">
              <img src="/logo.png" alt="SmashArena Logo" className="w-10 h-10 object-contain drop-shadow-[0_0_8px_rgba(var(--primary-rgb),0.3)] group-hover:scale-110 transition-transform duration-300" />
              <span className="font-display text-xl tracking-tighter group-hover:text-primary transition-colors">
                SMASHARENA
              </span>
            </Link>
            <h2 className="text-3xl font-display tracking-wide mb-4">
              BERGABUNG BERSAMA<br /><span className="text-primary">SMASHARENA</span>
            </h2>
            <p className="text-sm text-text-secondary">
              Buat akun untuk mulai memesan lapangan, melihat jadwal real-time, dan mengelola riwayat permainan kamu.
            </p>
          </div>

          <div className="relative z-10 mt-12 space-y-4">
            {[
              { icon: ShieldCheck, text: 'Pembayaran Aman via QRIS' },
              { icon: User, text: 'Manajemen Jadwal Mudah' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-text-secondary">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <item.icon className="w-4 h-4" />
                </div>
                {item.text}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="col-span-3 p-8 sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-text-primary">Buat Akun Baru</h2>
            <p className="text-text-secondary mt-1 text-sm">Lengkapi data diri kamu di bawah ini</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                label="Nama Lengkap"
                placeholder="Ahmad Rizky"
                icon={User}
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Nomor WhatsApp"
                placeholder="081234567890"
                icon={Phone}
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="nama@email.com"
              icon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  icon={Lock}
                  error={errors.password?.message}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 p-1 rounded-md text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                
                {/* Strength Indicator */}
                {passwordVal && (
                  <div className="mt-2">
                    <div className="flex gap-1 h-1.5 w-full rounded-full overflow-hidden bg-bg-elevated">
                      {[1, 2, 3, 4].map(level => (
                        <div 
                          key={level} 
                          className={cn("flex-1 transition-colors duration-300", level <= passwordStrength.score ? passwordStrength.color : 'bg-transparent')} 
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-text-muted mt-1 text-right">{passwordStrength.label}</p>
                  </div>
                )}
              </div>

              <Input
                label="Konfirmasi Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                icon={Lock}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative flex items-center pt-1">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-border bg-bg-elevated text-primary focus:ring-primary/40 focus:ring-offset-bg-surface"
                    {...register('terms')}
                  />
                </div>
                <span className="text-sm text-text-secondary leading-relaxed group-hover:text-text-primary transition-colors">
                  Saya setuju dengan <a href="#" className="text-primary hover:underline">Syarat & Ketentuan</a> serta <a href="#" className="text-primary hover:underline">Kebijakan Privasi</a> yang berlaku.
                </span>
              </label>
              {errors.terms && <p className="text-xs text-red-400 mt-1 ml-7">{errors.terms.message}</p>}
            </div>

            <Button
              type="submit"
              className="w-full mt-2"
              size="lg"
              loading={isSubmitting}
            >
              Daftar Sekarang
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-text-secondary">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-primary hover:text-primary-light font-medium transition-colors">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </PageWrapper>
  )
}
