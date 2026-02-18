import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bomb, Wallet } from 'lucide-react'

// Constants
const GRID_SIZE = 16
const MINE_COUNT = 3
const MULTIPLIERS = [1.1, 1.3, 1.6, 2.0, 2.5, 3.2, 4.0, 5.0, 6.5, 8.5, 11.0, 15.0, 20.0]

export default function Mines({ balance, updateBalance }: { balance: number, updateBalance: (n: number) => void }) {
    const [gameActive, setGameActive] = useState(false)
    const [bet, setBet] = useState(10)
    const [grid, setGrid] = useState<boolean[]>(Array(GRID_SIZE).fill(false)) // true = mine
    const [revealed, setRevealed] = useState<boolean[]>(Array(GRID_SIZE).fill(false))
    const [gameOver, setGameOver] = useState(false)
    const [win, setWin] = useState(false)
    const [step, setStep] = useState(0)

    const startGame = () => {
        if (bet > balance) return alert("Insufficient funds!")
        updateBalance(-bet)
        
        // Generate Mines
        const newGrid = Array(GRID_SIZE).fill(false)
        let placed = 0
        while (placed < MINE_COUNT) {
            const idx = Math.floor(Math.random() * GRID_SIZE)
            if (!newGrid[idx]) {
                newGrid[idx] = true
                placed++
            }
        }
        
        setGrid(newGrid)
        setRevealed(Array(GRID_SIZE).fill(false))
        setGameActive(true)
        setGameOver(false)
        setWin(false)
        setStep(0)
    }

    const handleTileClick = (index: number) => {
        if (!gameActive || revealed[index] || gameOver) return

        const newRevealed = [...revealed]
        newRevealed[index] = true
        setRevealed(newRevealed)

        if (grid[index]) {
            // Hit Mine
            setGameOver(true)
            setGameActive(false)
        } else {
            // Hit Gem
            const newStep = step + 1
            setStep(newStep)
            if (newStep === GRID_SIZE - MINE_COUNT) {
                cashOut(newStep)
            }
        }
    }

    const cashOut = (currentStep = step) => {
        if (!gameActive) return
        const multiplier = MULTIPLIERS[currentStep - 1] || 1.0
        const winnings = Math.floor(bet * multiplier)
        updateBalance(winnings)
        setGameActive(false)
        setWin(true)
        setGameOver(true) // End game state but positive
    }

    const currentMultiplier = step > 0 ? MULTIPLIERS[step - 1] : 1.0
    const nextMultiplier = MULTIPLIERS[step]
    const potentialWin = Math.floor(bet * currentMultiplier)

    return (
        <div className="flex flex-col items-center">
            {/* Controls */}
            <div className="w-full mb-6 flex justify-between items-center bg-gray-900 p-4 rounded-xl border border-gray-700">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Bet Amount</label>
                        <input 
                            type="number" 
                            value={bet} 
                            onChange={(e) => setBet(Math.max(1, parseInt(e.target.value) || 0))}
                            disabled={gameActive}
                            className="bg-gray-800 border border-gray-700 rounded px-3 py-2 w-24 text-white font-mono focus:border-purple-500 outline-none transition-colors"
                        />
                    </div>
                    <div className="flex flex-col">
                         <label className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Next Multiplier</label>
                         <span className="text-green-400 font-mono text-xl">x{nextMultiplier?.toFixed(2) || '-'}</span>
                    </div>
                </div>

                {!gameActive ? (
                    <button 
                        onClick={startGame}
                        className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg shadow-purple-900/50 transition-all active:scale-95"
                    >
                        Place Bet
                    </button>
                ) : (
                    <button 
                        onClick={() => cashOut()}
                        className={`bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg shadow-green-900/50 transition-all active:scale-95 ${step === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={step === 0}
                    >
                        Cash Out ({potentialWin})
                    </button>
                )}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-4 gap-3 w-full max-w-sm aspect-square">
                {Array.from({ length: GRID_SIZE }).map((_, i) => (
                    <Tile 
                        key={i} 
                        revealed={revealed[i]} 
                        isMine={grid[i]} 
                        onClick={() => handleTileClick(i)} 
                        gameOver={gameOver}
                    />
                ))}
            </div>

            {/* Game Over Message */}
            <AnimatePresence>
                {gameOver && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className={`mt-6 px-6 py-3 rounded-full font-bold text-lg flex items-center gap-2 ${win ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}
                    >
                        {win ? (
                            <>
                                <Wallet size={20} />
                                Won {potentialWin} MSJ Points!
                            </>
                        ) : (
                            <>
                                <Bomb size={20} />
                                BUSTED! Lost {bet} Points.
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

interface TileProps {
    revealed: boolean;
    isMine: boolean;
    onClick: () => void;
    gameOver: boolean;
}

function Tile({ revealed, isMine, onClick, gameOver }: TileProps) {
    // If game over, reveal everything faintly
    const showContent = revealed || gameOver

    return (
        <motion.button
            whileHover={!revealed && !gameOver ? { scale: 1.05 } : {}}
            whileTap={!revealed && !gameOver ? { scale: 0.95 } : {}}
            onClick={onClick}
            className={`
                relative rounded-xl border-b-4 transition-all duration-200 w-full h-full flex items-center justify-center text-3xl
                ${revealed 
                    ? (isMine ? 'bg-red-900 border-red-950' : 'bg-gray-800 border-gray-900') 
                    : 'bg-gray-700 border-gray-800 hover:bg-gray-600'
                }
                ${gameOver && !revealed && isMine ? 'opacity-50 bg-red-900/50' : ''}
            `}
            disabled={revealed || gameOver}
        >
            <AnimatePresence>
                {showContent && (
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        {isMine ? '💣' : '💎'}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.button>
    )
}
