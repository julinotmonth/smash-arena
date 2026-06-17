import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'
import { authAPI } from '../../services/authService'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import PageWrapper from '../../components/layout/PageWrapper'
import { cn } from '../../utils/cn'

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export default function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectUrl = searchParams.get('redirect') || '/'
  
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [isShake, setIsShake] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data) => {
    try {
      const response = await authAPI.login(data)
      const { user, token } = response.data
      login(user, token)
      toast.success(`Selamat datang kembali, ${user.name}!`)
      navigate(user.role === 'admin' ? '/admin' : redirectUrl, { replace: true })
    } catch (error) {
      setIsShake(true)
      setTimeout(() => setIsShake(false), 500)
      toast.error(error.response?.data?.message || 'Gagal login. Periksa kembali email & password.')
    }
  }

  return (
    <PageWrapper className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative court-pattern">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        animate={isShake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full relative z-10"
      >
        <div className="glass-strong rounded-3xl p-8 sm:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3 mb-6 group cursor-pointer">
              <img src="/logo.png" alt="SmashArena Logo" className="w-12 h-12 object-contain drop-shadow-[0_0_8px_rgba(var(--primary-rgb),0.4)] group-hover:scale-110 transition-transform duration-300" />
              <span className="font-display text-2xl tracking-tighter group-hover:text-primary transition-colors">
                SMASHARENA
              </span>
            </Link>
            <h2 className="text-2xl font-bold text-text-primary">Selamat Datang</h2>
            <p className="text-text-secondary mt-2 text-sm">
              Masuk untuk melanjutkan booking lapangan
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="nama@email.com"
              icon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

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
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-border bg-bg-elevated text-primary focus:ring-primary/40 focus:ring-offset-bg-surface" />
                <span className="text-text-secondary">Ingat saya</span>
              </label>
              <a href="#" className="text-primary hover:text-primary-light transition-colors">
                Lupa password?
              </a>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting}
            >
              Masuk
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-text-secondary relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <span className="relative bg-bg-surface/50 px-4">Atau</span>
          </div>

          <p className="mt-6 text-center text-sm text-text-secondary">
            Belum punya akun?{' '}
            <Link to="/register" className="text-primary hover:text-primary-light font-medium transition-colors">
              Daftar di sini
            </Link>
          </p>
          
          <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs text-text-secondary text-center">
            <p className="font-semibold text-primary mb-1">Demo Akun Admin:</p>
            <p>admin@smasharena.com / admin123</p>
          </div>
        </div>
      </motion.div>
    </PageWrapper>
  )
}
