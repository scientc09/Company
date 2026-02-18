import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star } from 'lucide-react'

const PRIZES = [0, 50, 100, 200, 500, 1000, 0, 50, 100, 2500]

export default function Wheel({ updateBalance }: { updateBalance: (n: number) => void }) {
    const [spinning, setSpinning] = useState(false)
    const [rotation, setRotation] = useState(0)
    const [win, setWin] = useState<number | null>(null)

    const spin = () => {
        if (spinning) return
        setSpinning(true)
        setWin(null)

        const newRotation = rotation + 1800 + Math.random() * 360
        setRotation(newRotation)

        setTimeout(() => {
            const normalized = newRotation % 360
            const segment = Math.floor((360 - normalized) / (360 / PRIZES.length)) % PRIZES.length
            const prize = PRIZES[segment]
            setWin(prize)
            updateBalance(prize)
            setSpinning(false)
        }, 5000)
    }

    return (
        <div className="flex flex-col items-center gap-8 py-4">
            <div className="relative">
                {/* Pointer */}
                <div className="absolute top-[-20px] left-1/2 -translate-x-1/2 z-10 text-yellow-400 drop-shadow-md">
                    <Star fill="currentColor" size={32} />
                </div>

                {/* The Wheel */}
                <motion.div 
                    animate={{ rotate: rotation }}
                    transition={{ duration: 5, ease: "circOut" }}
                    className="w-64 h-64 rounded-full border-8 border-gray-800 relative overflow-hidden shadow-2xl"
                    style={{ background: 'conic-gradient(#3b82f6 0% 10%, #ef4444 10% 20%, #8b5cf6 20% 30%, #10b981 30% 40%, #f59e0b 40% 50%, #3b82f6 50% 60%, #ef4444 60% 70%, #8b5cf6 70% 80%, #10b981 80% 90%, #f59e0b 90% 100%)' }}
                >
                    {PRIZES.map((p, i) => (
                        <div 
                            key={i} 
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 origin-bottom text-xs font-black text-white"
                            style={{ 
                                height: '120px', 
                                transform: `rotate(${i * (360/PRIZES.length)}deg) translateY(-110px)` 
                            }}
                        >
                            {p || 'LOSE'}
                        </div>
                    ))}
                    <div className="absolute inset-0 rounded-full border-[16px] border-black/10 pointer-events-none" />
                </motion.div>
            </div>

            <button 
                onClick={spin}
                disabled={spinning}
                className="bg-yellow-500 hover:bg-yellow-400 text-black font-black py-4 px-12 rounded-full shadow-lg shadow-yellow-900/50 transition-all active:scale-95 disabled:opacity-50"
            >
                {spinning ? 'SPINNING...' : 'SPIN FOR FREE!'}
            </button>

            {win !== null && (
                <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }}
                    className="text-2xl font-black text-yellow-400 flex items-center gap-2"
                >
                    <Trophy /> {win > 0 ? `YOU WON ${win} MSJ!` : 'BETTER LUCK NEXT TIME!'}
                </motion.div>
            )}
        </div>
    )
}
