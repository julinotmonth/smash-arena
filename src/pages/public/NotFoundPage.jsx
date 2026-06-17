import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import PageWrapper from '../../components/layout/PageWrapper'
import Button from '../../components/ui/Button'

export default function NotFoundPage() {
  return (
    <PageWrapper className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 court-pattern relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-red-500/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="text-center relative z-10 max-w-md w-full">
        <h1 className="font-display text-[150px] leading-none text-primary/20 select-none">
          404
        </h1>
        <div className="absolute inset-0 flex items-center justify-center">
          <h2 className="text-4xl font-bold bg-bg-base px-4 py-2">Oops!</h2>
        </div>
        
        <p className="mt-8 text-text-secondary text-lg">
          Halaman yang kamu cari tidak ditemukan atau sudah dipindahkan.
        </p>
        
        <div className="mt-8 flex gap-4 justify-center">
          <Button variant="secondary" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Button>
          <Link to="/">
            <Button>
              <Home className="w-4 h-4" /> Beranda
            </Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  )
}
