import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Clock, CreditCard, BarChart3, Smartphone, ArrowRight, MapPin, Phone, ChevronRight, Star } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import PageWrapper from '../../components/layout/PageWrapper'
import { cn } from '../../utils/cn'

/* ───── Animation Variants ───── */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
}
const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
}

/* ───── Counter Hook ───── */
function useCountUp(target, duration = 2000) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    let start = 0
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target, duration])
  return { count, ref }
}

/* ───── HERO SECTION ───── */
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden court-pattern">
      {/* Gradient mesh background */}
      <div className="absolute inset-0 gradient-mesh pointer-events-none" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-0 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left - Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                <Star className="w-3 h-3" /> GOR #1 di Sidoarjo
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.85] tracking-tighter"
            >
              BOOK YOUR
              <br />
              COURT,
              <br />
              <span className="text-primary">PLAY YOUR</span>
              <br />
              <span className="text-primary">GAME</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-text-secondary text-lg max-w-md leading-relaxed">
              Sistem booking lapangan badminton online untuk SmashArena —
              Cepat, Mudah, dan Transparan. 6 lapangan tersedia.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <Link to="/booking">
                <Button size="lg" className="group">
                  Pesan Sekarang
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/schedule">
                <Button variant="secondary" size="lg">Lihat Jadwal</Button>
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-6 pt-4">
              {[
                { label: 'Lapangan', value: '6' },
                { label: 'Online', value: '24/7' },
                { label: 'QRIS Ready', value: '✓' },
                { label: 'Real-time', value: '✓' },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-primary font-display tracking-wide">{stat.value}</div>
                  <div className="text-xs text-text-muted mt-0.5">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right - Floating Cards */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="hidden lg:flex relative justify-center items-center min-h-[500px]"
          >
            {/* Main illustration area */}
            <div className="relative w-80 h-80">
              {/* Court illustration */}
              <div className="absolute inset-0 rounded-3xl bg-bg-elevated border border-border overflow-hidden">
                <div className="absolute inset-4 rounded-2xl border-2 border-primary/20">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full h-0.5 bg-primary/20" />
                  </div>
                  <div className="absolute inset-0 flex justify-center">
                    <div className="h-full w-0.5 bg-primary/20" />
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-primary/20" />
                </div>
              </div>

              {/* Floating card 1 */}
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-8 glass rounded-xl px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-medium text-text-primary">Lapangan 3 · Tersedia</span>
                </div>
              </motion.div>

              {/* Floating card 2 */}
              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-4 -left-8 glass rounded-xl px-4 py-3 shadow-lg"
              >
                <div className="text-xs text-text-muted">Booking Hari Ini</div>
                <div className="text-xl font-bold text-primary font-display">24</div>
              </motion.div>

              {/* Floating card 3 */}
              <motion.div
                animate={{ y: [-3, 7, -3] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="absolute top-1/2 -right-16 glass rounded-xl px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-accent-yellow" />
                  <span className="text-xs font-medium text-text-primary">QRIS Ready</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ───── FEATURES SECTION ───── */
function FeaturesSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const features = [
    { icon: Clock, title: 'Booking Online 24/7', desc: 'Pesan lapangan kapan saja, dari mana saja. Tidak perlu antri atau telepon.' },
    { icon: CreditCard, title: 'Bayar Mudah via QRIS', desc: 'Pembayaran non-tunai yang aman dan cepat menggunakan QRIS.' },
    { icon: BarChart3, title: 'Jadwal Real-time', desc: 'Lihat ketersediaan lapangan secara langsung. Tidak ada double booking.' },
    { icon: Smartphone, title: 'Riwayat Pemesanan', desc: 'Pantau status booking dan histori pemesanan kamu dengan mudah.' },
  ]

  return (
    <section className="py-24 bg-bg-base" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight mb-4">
            KENAPA PILIH <span className="text-primary">SMASHARENA?</span>
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto">
            Nikmati pengalaman booking lapangan badminton yang modern dan efisien
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((f, i) => (
            <motion.div key={i} variants={itemVariants}>
              <Card glow className="h-full text-center group">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-text-primary mb-2">{f.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ───── COURTS SHOWCASE ───── */
function CourtsSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const courts = [1, 2, 3, 4, 5, 6]
  const statuses = ['Tersedia', 'Tersedia', 'Sedang Digunakan', 'Tersedia', 'Tersedia', 'Sedang Digunakan']

  return (
    <section className="py-24 bg-bg-surface" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight mb-4">
            6 LAPANGAN <span className="text-primary">PREMIUM</span> KAMI
          </h2>
          <p className="text-text-secondary">Semua lapangan dilengkapi pencahayaan LED dan lantai profesional</p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {courts.map((n, i) => (
            <motion.div key={n} variants={itemVariants}>
              <Card glow className="overflow-hidden group">
                {/* Court Illustration */}
                <div className="h-40 bg-bg-elevated rounded-xl mb-4 relative overflow-hidden">
                  <div className="absolute inset-3 rounded-lg border border-primary/15">
                    <div className="absolute inset-0 flex items-center"><div className="w-full h-px bg-primary/15" /></div>
                    <div className="absolute inset-0 flex justify-center"><div className="h-full w-px bg-primary/15" /></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-primary/15" />
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={cn(
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium',
                      statuses[i] === 'Tersedia'
                        ? 'bg-green-400/10 text-green-400 border border-green-400/30'
                        : 'bg-red-400/10 text-red-400 border border-red-400/30'
                    )}>
                      <span className={cn('w-1.5 h-1.5 rounded-full', statuses[i] === 'Tersedia' ? 'bg-green-400 animate-pulse' : 'bg-red-400')} />
                      {statuses[i]}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-text-primary">Lapangan {n}</h3>
                    <p className="text-xs text-text-muted mt-0.5">Rp 50.000/jam</p>
                  </div>
                  <Link to={`/booking?court=${n}`}>
                    <Button variant="secondary" size="sm" className="text-xs">
                      Pesan <ChevronRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ───── HOW IT WORKS ───── */
function HowItWorksSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const steps = [
    { num: '01', icon: '🔍', title: 'Pilih Jadwal', desc: 'Cek ketersediaan lapangan sesuai tanggal dan jam yang kamu inginkan.' },
    { num: '02', icon: '📝', title: 'Isi Formulir', desc: 'Lengkapi data pemesanan dan pilih lapangan yang diinginkan.' },
    { num: '03', icon: '✅', title: 'Bayar & Konfirmasi', desc: 'Bayar via QRIS dan tunggu konfirmasi dari admin dalam hitungan menit.' },
  ]

  return (
    <section className="py-24 bg-bg-base court-pattern" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight mb-4">
            BOOKING DALAM <span className="text-primary">3 LANGKAH</span>
          </h2>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 relative"
        >
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

          {steps.map((step, i) => (
            <motion.div key={i} variants={itemVariants} className="text-center relative">
              <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-6">
                <span className="font-display text-2xl text-primary">{step.num}</span>
              </div>
              <div className="text-3xl mb-3">{step.icon}</div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">{step.title}</h3>
              <p className="text-sm text-text-secondary max-w-xs mx-auto">{step.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ───── LOCATION SECTION ───── */
function LocationSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="py-24 bg-bg-surface" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="grid lg:grid-cols-2 gap-12 items-center"
        >
          {/* Left */}
          <div className="space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl tracking-tight">
              TEMUKAN <span className="text-primary">KAMI</span>
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-text-primary font-medium">Alamat</p>
                  <p className="text-sm text-text-secondary">Desa Sumorame, Kec. Candi, Kab. Sidoarjo, Jawa Timur</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-text-primary font-medium">Jam Operasional</p>
                  <p className="text-sm text-text-secondary">Senin – Minggu · 06.00 – 23.00 WIB</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-text-primary font-medium">Kontak</p>
                  <p className="text-sm text-text-secondary">+62 812-3456-7890 (WhatsApp)</p>
                </div>
              </div>
            </div>
            <a
              href="https://maps.google.com/?q=Sumorame,Candi,Sidoarjo"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary" size="md" className="mt-2">
                <MapPin className="w-4 h-4" /> Buka di Google Maps
              </Button>
            </a>
          </div>

          {/* Right - Map placeholder */}
          <div className="rounded-2xl overflow-hidden border-2 border-primary/20 h-80 bg-bg-elevated relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31665.05!2d112.7!3d-7.45!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7e1!2ssumorame!5e0!3m2!1sid!2sid!4v1"
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'invert(0.9) hue-rotate(180deg) brightness(0.8) contrast(1.2)' }}
              allowFullScreen=""
              loading="lazy"
              title="Lokasi SmashArena"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ───── CTA SECTION ───── */
function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20" />
      <div className="absolute inset-0 court-pattern opacity-50" />
      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <h2 className="font-display text-5xl sm:text-7xl tracking-tight mb-4">
          SIAP <span className="text-primary">BERMAIN?</span>
        </h2>
        <p className="text-text-secondary text-lg mb-8 max-w-lg mx-auto">
          Daftar gratis dan booking lapangan pertamamu sekarang.
        </p>
        <Link to="/register">
          <Button size="xl" className="shadow-lg shadow-primary/30">
            Daftar Sekarang — Gratis!
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
      </div>
    </section>
  )
}

/* ───── MAIN HOMEPAGE ───── */
export default function HomePage() {
  return (
    <PageWrapper>
      <HeroSection />
      <FeaturesSection />
      <CourtsSection />
      <HowItWorksSection />
      <LocationSection />
      <CTASection />
    </PageWrapper>
  )
}
