import { useState } from 'react'
import { motion } from 'framer-motion'
import { Club, Diamond, Heart, Spade, RefreshCw, Play } from 'lucide-react'
import { clsx } from 'clsx'

// --- Types ---
type Card = { suit: string; rank: string; value: number }
type GameState = 'betting' | 'revealed' | 'result'

const SUITS = ['H', 'D', 'C', 'S']
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

const getVal = (r: string) => {
    if (r === 'A') return 14
    if (r === 'K') return 13
    if (r === 'Q') return 12
    if (r === 'J') return 11
    return parseInt(r)
}

const createDeck = () => {
    const deck: Card[] = []
    SUITS.forEach(s => RANKS.forEach(r => deck.push({ suit: s, rank: r, value: getVal(r) })))
    return deck.sort(() => Math.random() - 0.5)
}

const evaluateHand = (hand: Card[]) => {
    const values = hand.map(c => c.value).sort((a, b) => b - a)
    const suits = hand.map(c => c.suit)
    const isFlush = suits.every(s => s === suits[0])
    const isStraight = (values[0] - values[1] === 1 && values[1] - values[2] === 1) || 
                       (values[0] === 14 && values[1] === 3 && values[2] === 2) // A-3-2

    const isThreeOfAKind = values[0] === values[1] && values[1] === values[2]
    const isPair = values[0] === values[1] || values[1] === values[2] || values[0] === values[2]

    if (isFlush && isStraight) return { score: 6, label: 'Straight Flush' }
    if (isThreeOfAKind) return { score: 5, label: 'Three of a Kind' }
    if (isStraight) return { score: 4, label: 'Straight' }
    if (isFlush) return { score: 3, label: 'Flush' }
    if (isPair) return { score: 2, label: 'Pair' }
    return { score: 1, label: 'High Card' }
}

export default function Poker({ balance, updateBalance }: { balance: number; updateBalance: (n: number) => void }) {
    const [gameState, setGameState] = useState<GameState>('betting')
    const [ante, setAnte] = useState(100)
    const [playerHand, setPlayerHand] = useState<Card[]>([])
    const [dealerHand, setDealerHand] = useState<Card[]>([])
    const [message, setMessage] = useState('')

    const startHand = () => {
        if (ante > balance) return alert("Insufficient funds!")
        updateBalance(-ante)
        
        const deck = createDeck()
        setPlayerHand([deck[0], deck[1], deck[2]])
        setDealerHand([deck[3], deck[4], deck[5]])
        setGameState('revealed')
        setMessage('')
    }

    const handlePlay = () => {
        if (ante > balance) return alert("Insufficient funds for Play bet!")
        updateBalance(-ante) // Play bet must match Ante

        const pEval = evaluateHand(playerHand)
        const dEval = evaluateHand(dealerHand)
        const dQualifies = dEval.score > 1 || dealerHand.some(c => c.value >= 12) // Queen High or better

        let winAmount = 0
        if (!dQualifies) {
            winAmount = ante * 3 // Ante wins 1:1, Play pushes
            setMessage('Dealer does not qualify. Ante Wins!')
        } else if (pEval.score > dEval.score) {
            winAmount = ante * 4 // Both win 1:1
            setMessage(`${pEval.label} beats ${dEval.label}!`)
        } else if (pEval.score < dEval.score) {
            setMessage(`Dealer's ${dEval.label} wins.`)
        } else {
            // Compare High Cards
            const pHigh = playerHand.map(c => c.value).sort((a,b)=>b-a)
            const dHigh = dealerHand.map(c => c.value).sort((a,b)=>b-a)
            let winner = 0
            for(let i=0; i<3; i++) {
                if(pHigh[i] > dHigh[i]) { winner = 1; break; }
                if(dHigh[i] > pHigh[i]) { winner = 2; break; }
            }
            if(winner === 1) { winAmount = ante * 4; setMessage('High Card Win!'); }
            else if(winner === 2) setMessage('Dealer High Card Win.');
            else { winAmount = ante * 2; setMessage('Push.'); }
        }

        updateBalance(winAmount)
        setGameState('result')
    }

    return (
        <div className="flex flex-col items-center gap-8">
            {/* Dealer */}
            <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Dealer</span>
                <div className="flex gap-2">
                    {dealerHand.map((c, i) => (
                        <CardUI key={i} card={c} hidden={gameState !== 'result'} />
                    ))}
                </div>
            </div>

            <div className="h-8 text-center font-bold text-purple-400">
                {message}
            </div>

            {/* Player */}
            <div className="flex flex-col items-center gap-2">
                <div className="flex gap-2">
                    {playerHand.map((c, i) => (
                        <CardUI key={i} card={c} hidden={gameState === 'betting'} />
                    ))}
                </div>
                <span className="text-xs font-bold text-purple-500 uppercase tracking-widest">Your Hand</span>
            </div>

            {/* Controls */}
            <div className="w-full bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col gap-4">
                {gameState === 'betting' || gameState === 'result' ? (
                    <div className="flex gap-4">
                        <input 
                            type="number" 
                            value={ante} 
                            onChange={(e) => setAnte(parseInt(e.target.value) || 0)}
                            className="bg-gray-800 border border-gray-700 rounded px-4 py-2 w-1/3 font-mono"
                        />
                        <button 
                            onClick={startHand}
                            className="flex-1 bg-purple-600 hover:bg-purple-500 py-3 rounded-lg font-bold flex items-center justify-center gap-2"
                        >
                            {gameState === 'result' ? <RefreshCw size={18}/> : <Play size={18}/>}
                            DEAL
                        </button>
                    </div>
                ) : (
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setGameState('result')} // Fold
                            className="flex-1 bg-gray-700 hover:bg-gray-600 py-3 rounded-lg font-bold"
                        >
                            FOLD
                        </button>
                        <button 
                            onClick={handlePlay}
                            className="flex-1 bg-green-600 hover:bg-green-500 py-3 rounded-lg font-bold"
                        >
                            PLAY ({ante})
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

function CardUI({ card, hidden }: { card: Card; hidden: boolean }) {
    if (hidden) return <div className="w-16 h-24 bg-blue-900 rounded-lg border-2 border-blue-800 shadow-xl" />

    const isRed = card.suit === 'H' || card.suit === 'D'
    const SuitIcon = card.suit === 'H' ? Heart : card.suit === 'D' ? Diamond : card.suit === 'C' ? Club : Spade

    return (
        <motion.div 
            initial={{ rotateY: 90 }} 
            animate={{ rotateY: 0 }}
            className="w-16 h-24 bg-white rounded-lg shadow-xl flex flex-col items-center justify-center text-black relative"
        >
            <span className={clsx("absolute top-1 left-1 text-xs font-bold", isRed ? 'text-red-600' : 'text-black')}>{card.rank}</span>
            <SuitIcon size={24} className={isRed ? 'text-red-600' : 'text-black'} fill="currentColor" />
        </motion.div>
    )
}
