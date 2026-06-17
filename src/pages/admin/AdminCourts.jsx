import { useState, useEffect } from 'react'
import { Settings, CheckCircle2, AlertTriangle, Power } from 'lucide-react'
import toast from 'react-hot-toast'
import { courtAPI } from '../../services/scheduleService'
import PageWrapper from '../../components/layout/PageWrapper'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { cn } from '../../utils/cn'

export default function AdminCourts() {
  const [courts, setCourts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModal, setEditModal] = useState({ isOpen: false, court: null })
  const [newPrice, setNewPrice] = useState('')

  useEffect(() => {
    fetchCourts()
  }, [])

  const fetchCourts = async () => {
    try {
      const res = await courtAPI.getAll()
      setCourts(res.data.courts)
    } catch (error) {
      toast.error('Gagal memuat data lapangan')
    } finally {
      setLoading(false)
    }
  }

  const toggleCourtStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'maintenance' : 'active'
    try {
      await courtAPI.update(id, { status: newStatus })
      toast.success(`Status lapangan berhasil diubah ke ${newStatus}`)
      fetchCourts() // re-fetch
    } catch (error) {
      toast.error('Gagal mengubah status lapangan')
    }
  }

  const handleSavePrice = async () => {
    try {
      await courtAPI.update(editModal.court.id, { pricePerHour: parseInt(newPrice) })
      toast.success('Harga berhasil diperbarui')
      setEditModal({ isOpen: false, court: null })
      fetchCourts()
    } catch (error) {
      toast.error('Gagal mengubah harga lapangan')
    }
  }

  return (
    <PageWrapper className="p-6 ml-64 min-h-screen">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Manajemen Lapangan</h1>
          <p className="text-text-secondary text-sm">Atur ketersediaan dan status setiap lapangan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {courts.map(court => (
          <Card key={court.id} className="relative overflow-hidden group">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="w-full h-full border-4 border-primary/20 m-4 rounded-xl relative">
                <div className="absolute top-1/2 w-full border-t-4 border-primary/20" />
                <div className="absolute left-1/2 h-full border-l-4 border-primary/20" />
              </div>
            </div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-text-primary mb-1">{court.name}</h3>
                  <p className="text-sm text-text-muted">Rp {court.pricePerHour.toLocaleString('id-ID')}/jam</p>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5",
                  court.status === 'active' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                )}>
                  {court.status === 'active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {court.status === 'active' ? 'Aktif' : 'Maintenance'}
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-bg-elevated rounded-xl p-4 flex items-center justify-between border border-border">
                  <div>
                    <p className="text-sm font-medium text-text-primary">Status Operasional</p>
                    <p className="text-xs text-text-muted">Nonaktifkan jika lapangan sedang diperbaiki</p>
                  </div>
                  
                  {/* Custom Toggle Switch */}
                  <button 
                    onClick={() => toggleCourtStatus(court.id, court.status)}
                    className={cn(
                      "relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-bg-surface cursor-pointer",
                      court.status === 'active' ? 'bg-primary' : 'bg-gray-600'
                    )}
                  >
                    <span 
                      className={cn(
                        "absolute top-1 bg-white w-4 h-4 rounded-full transition-all duration-300 shadow-md",
                        court.status === 'active' ? 'left-7' : 'left-1'
                      )}
                    />
                  </button>
                </div>

                <div className="flex gap-2">
                  <Button variant="secondary" className="w-full flex-1" size="sm" onClick={() => {
                    setEditModal({ isOpen: true, court: court })
                    setNewPrice(court.pricePerHour.toString())
                  }}>
                    <Settings className="w-4 h-4" /> Edit Harga
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ isOpen: false, court: null })}
        title="Edit Harga Lapangan"
      >
        {editModal.court && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Harga per Jam (Rp) untuk {editModal.court.name}
              </label>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active transition-all"
                placeholder="Misal: 50000"
              />
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <Button variant="secondary" onClick={() => setEditModal({ isOpen: false, court: null })}>
                Batal
              </Button>
              <Button onClick={handleSavePrice}>
                Simpan Harga
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  )
}
