import { useState, type SVGProps } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dice5 } from 'lucide-react'

export default function Dice({ balance, updateBalance }: { balance: number, updateBalance: (n: number) => void }) {
    const [bet, setBet] = useState(10)
    const [rollUnder, setRollUnder] = useState(50)
    const [rolling, setRolling] = useState(false)
    const [lastRoll, setLastRoll] = useState<number | null>(null)
    const [win, setWin] = useState<boolean | null>(null)

    const winChance = rollUnder
    const multiplier = 99 / winChance
    const potentialWin = Math.floor(bet * multiplier)

    const rollDice = async () => {
        if (bet > balance) return alert("Insufficient funds!")
        if (rolling) return

        updateBalance(-bet)
        setRolling(true)
        setWin(null)
        setLastRoll(null)

        // Animation delay
        await new Promise(r => setTimeout(r, 600))

        const result = Math.random() * 100
        setLastRoll(result)
        
        if (result < rollUnder) {
            // Win
            updateBalance(potentialWin)
            setWin(true)
        } else {
            // Lose
            setWin(false)
        }
        setRolling(false)
    }

    return (
        <div className="flex flex-col gap-8">
             {/* Controls */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900 p-6 rounded-2xl border border-gray-700">
                <div>
                    <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 block">Bet Amount</label>
                    <div className="flex items-center bg-gray-800 rounded-lg border border-gray-700 p-2">
                        <span className="text-gray-500 mr-2">$</span>
                        <input 
                            type="number" 
                            value={bet} 
                            onChange={(e) => setBet(Math.max(1, parseInt(e.target.value) || 0))}
                            className="bg-transparent w-full text-white font-mono outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 block">Win Chance</label>
                    <div className="flex justify-between items-center mb-2">
                         <span className="text-purple-400 font-bold">{winChance}%</span>
                         <span className="text-gray-500 text-xs">Multiplier: x{multiplier.toFixed(2)}</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="98" 
                        value={rollUnder} 
                        onChange={(e) => setRollUnder(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                </div>
            </div>

            {/* Game Area */}
            <div className="relative h-32 bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden flex items-center px-8">
                {/* Result Marker */}
                <motion.div 
                    className="absolute top-0 bottom-0 w-1 bg-white z-20 shadow-[0_0_15px_rgba(255,255,255,0.8)]"
                    animate={{ left: lastRoll !== null ? `${lastRoll}%` : '50%' }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                />

                {/* Zones */}
                <div className="absolute inset-0 flex">
                    <div className="bg-green-500/20 h-full border-r border-green-500/50 flex items-center justify-center transition-all duration-300" style={{ width: `${rollUnder}%` }}>
                        <span className="text-green-500 font-bold opacity-50 text-4xl">WIN</span>
                    </div>
                    <div className="bg-red-500/20 h-full flex items-center justify-center flex-1 transition-all duration-300">
                        <span className="text-red-500 font-bold opacity-50 text-4xl">LOSE</span>
                    </div>
                </div>
                
                {/* Roll Value Display */}
                <AnimatePresence>
                    {lastRoll !== null && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 font-black text-5xl drop-shadow-2xl ${win ? 'text-green-400' : 'text-red-500'}`}
                        >
                            {lastRoll.toFixed(2)}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <button 
                onClick={rollDice} 
                disabled={rolling}
                className="w-full py-4 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-purple-900/50 text-xl transition-all active:scale-95 flex items-center justify-center gap-3"
            >
                {rolling ? <RefreshCcw className="animate-spin" /> : <Dice5 />}
                ROLL DICE
            </button>
        </div>
    )
}

function RefreshCcw(props: SVGProps<SVGSVGElement>) {
    return (
         <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
    )
}
