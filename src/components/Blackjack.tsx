import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wallet, RefreshCw, Hand, StopCircle, User, Cpu } from 'lucide-react'
import { clsx } from 'clsx'

// --- Types ---
type Card = { suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'; rank: string; value: number }
type GameState = 'betting' | 'playing' | 'dealer_turn' | 'result'

// --- Constants ---
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'] as const
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

// --- Helpers ---
const createDeck = () => {
  const deck: Card[] = []
  SUITS.forEach(suit => {
    RANKS.forEach(rank => {
      let value = parseInt(rank)
      if (['J', 'Q', 'K'].includes(rank)) value = 10
      if (rank === 'A') value = 11
      deck.push({ suit, rank, value })
    })
  })
  return deck.sort(() => Math.random() - 0.5)
}

const calculateScore = (hand: Card[]) => {
  let score = hand.reduce((acc, card) => acc + card.value, 0)
  let aceCount = hand.filter(c => c.rank === 'A').length
  while (score > 21 && aceCount > 0) {
    score -= 10
    aceCount--
  }
  return score
}

export default function Blackjack({ balance, updateBalance }: { balance: number; updateBalance: (n: number) => void }) {
  const [gameState, setGameState] = useState<GameState>('betting')
  const [bet, setBet] = useState(100)
  const [deck, setDeck] = useState<Card[]>([])
  const [playerHand, setPlayerHand] = useState<Card[]>([])
  const [dealerHand, setDealerHand] = useState<Card[]>([])
  const [message, setMessage] = useState('')

  const startRound = () => {
    if (bet > balance) return alert('Insufficient funds!')
    updateBalance(-bet)
    const newDeck = createDeck()
    const pHand = [newDeck.pop()!, newDeck.pop()!]
    const dHand = [newDeck.pop()!, newDeck.pop()!]
    
    setDeck(newDeck)
    setPlayerHand(pHand)
    setDealerHand(dHand)
    setGameState('playing')
    setMessage('')

    // Check instant Blackjack
    if (calculateScore(pHand) === 21) {
      handleStand(pHand, dHand, newDeck)
    }
  }

  const handleHit = () => {
    const newDeck = [...deck]
    const card = newDeck.pop()!
    const newHand = [...playerHand, card]
    setPlayerHand(newHand)
    setDeck(newDeck)

    if (calculateScore(newHand) > 21) {
      endRound(newHand, dealerHand, 'bust')
    }
  }

  const handleStand = (pHand = playerHand, dHand = dealerHand, currentDeck = deck) => {
    setGameState('dealer_turn')
    let currentDealerHand = [...dHand]
    const currentDeckState = [...currentDeck]

    // Dealer AI: Hit until 17
    const playDealer = async () => {
      while (calculateScore(currentDealerHand) < 17) {
        await new Promise(r => setTimeout(r, 600))
        const card = currentDeckState.pop()!
        currentDealerHand = [...currentDealerHand, card]
        setDealerHand(currentDealerHand)
        setDeck(currentDeckState)
      }
      endRound(pHand, currentDealerHand, 'compare')
    }
    playDealer()
  }

  const endRound = (pHand: Card[], dHand: Card[], reason: 'bust' | 'compare') => {
    const pScore = calculateScore(pHand)
    const dScore = calculateScore(dHand)
    let winAmount = 0
    let msg = ''

    if (reason === 'bust') {
      msg = 'Bust! You went over 21.'
    } else {
      if (dScore > 21) {
        msg = 'Dealer Busts! You Win!'
        winAmount = bet * 2
      } else if (pScore > dScore) {
        msg = `You Win! (${pScore} vs ${dScore})`
        winAmount = bet * 2
        // Blackjack pays 3:2 usually, but let's keep it simple 2x for now unless natural
        if (pScore === 21 && pHand.length === 2) winAmount = Math.floor(bet * 2.5)
      } else if (pScore === dScore) {
        msg = 'Push. Money back.'
        winAmount = bet
      } else {
        msg = `Dealer Wins. (${dScore} vs ${pScore})`
      }
    }

    if (winAmount > 0) updateBalance(winAmount)
    setMessage(msg)
    setGameState('result')
  }

  return (
    <div className="flex flex-col items-center gap-8 max-w-2xl mx-auto w-full">
      {/* Dealer Area */}
      <div className="w-full flex flex-col items-center min-h-[160px]">
        <div className="flex items-center gap-2 mb-4 text-gray-400">
          <Cpu size={20} />
          <span className="text-sm font-bold tracking-wider">DEALER</span>
          {gameState !== 'betting' && (
             <span className="bg-gray-800 px-2 py-0.5 rounded text-xs font-mono">
               {gameState === 'playing' ? '?' : calculateScore(dealerHand)}
             </span>
          )}
        </div>
        <div className="flex gap-[-4rem] justify-center perspective-1000">
           <AnimatePresence>
            {dealerHand.map((card, i) => (
              <PlayingCard 
                key={i} 
                card={card} 
                index={i} 
                hidden={i === 1 && gameState === 'playing'} 
              />
            ))}
          </AnimatePresence>
           {dealerHand.length === 0 && (
             <div className="w-24 h-36 bg-gray-800/20 rounded-xl border-2 border-dashed border-gray-700 flex items-center justify-center">
                <span className="text-gray-600 font-bold opacity-50">Empty</span>
             </div>
           )}
        </div>
      </div>

      {/* Message Area */}
      <div className="h-12 flex items-center justify-center">
         {message && (
             <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 px-6 py-2 rounded-full border border-gray-700 text-white font-bold shadow-lg"
             >
                {message}
             </motion.div>
         )}
      </div>

      {/* Player Area */}
      <div className="w-full flex flex-col items-center min-h-[160px]">
         <div className="flex gap-[-4rem] justify-center mb-4">
           <AnimatePresence>
            {playerHand.map((card, i) => (
              <PlayingCard key={i} card={card} index={i} />
            ))}
          </AnimatePresence>
           {playerHand.length === 0 && (
             <div className="w-24 h-36 bg-gray-800/20 rounded-xl border-2 border-dashed border-gray-700 flex items-center justify-center">
                <span className="text-gray-600 font-bold opacity-50">Empty</span>
             </div>
           )}
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          <User size={20} />
          <span className="text-sm font-bold tracking-wider">YOU</span>
          {gameState !== 'betting' && (
             <span className="bg-purple-900/50 text-purple-200 px-2 py-0.5 rounded text-xs font-mono border border-purple-500/30">
               {calculateScore(playerHand)}
             </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="w-full bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col gap-4">
        {gameState === 'betting' || gameState === 'result' ? (
             <div className="flex items-center justify-between gap-4">
                 <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2 border border-gray-700">
                    <span className="text-gray-400 text-xs font-bold">BET</span>
                    <input 
                        type="number" 
                        value={bet} 
                        onChange={(e) => setBet(Math.max(10, parseInt(e.target.value) || 0))}
                        className="bg-transparent w-20 text-white font-mono outline-none text-right"
                    />
                 </div>
                 <button 
                    onClick={startRound}
                    className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-all active:scale-95 shadow-lg shadow-green-900/50 flex items-center justify-center gap-2"
                 >
                    {gameState === 'result' ? <RefreshCw size={20} /> : <Wallet size={20} />}
                    {gameState === 'result' ? 'Play Again' : 'Deal Cards'}
                 </button>
             </div>
        ) : (
             <div className="grid grid-cols-2 gap-4">
                 <button 
                    onClick={handleHit}
                    disabled={gameState !== 'playing'}
                    className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white font-bold py-4 rounded-lg transition-all active:scale-95 flex flex-col items-center gap-1 border border-gray-600"
                 >
                    <Hand size={24} className="mb-1" />
                    HIT
                 </button>
                 <button 
                    onClick={() => handleStand()}
                    disabled={gameState !== 'playing'}
                    className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold py-4 rounded-lg transition-all active:scale-95 flex flex-col items-center gap-1 shadow-lg shadow-red-900/50"
                 >
                    <StopCircle size={24} className="mb-1" />
                    STAND
                 </button>
             </div>
        )}
      </div>
    </div>
  )
}

function PlayingCard({ card, index, hidden }: { card: Card; index: number; hidden?: boolean }) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -50, x: -50, rotate: -10 }}
      animate={{ opacity: 1, y: 0, x: index * 30, rotate: index * 5 - 5 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ delay: index * 0.1, type: 'spring' }}
      className={clsx(
        "relative w-24 h-36 bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col items-center justify-center select-none transform hover:-translate-y-2 transition-transform duration-200 cursor-default",
        hidden && "bg-blue-900 border-blue-800"
      )}
      style={{ marginLeft: index === 0 ? 0 : -60 }} // Overlap
    >
      {hidden ? (
        <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-50 rounded-xl" />
      ) : (
        <>
           <div className={clsx("absolute top-2 left-2 text-lg font-bold leading-none", isRed ? "text-red-600" : "text-black")}>
              {card.rank}
              <div className="text-xs">{getSuitIcon(card.suit)}</div>
           </div>
           <div className={clsx("text-4xl", isRed ? "text-red-600" : "text-black")}>
              {getSuitIcon(card.suit)}
           </div>
           <div className={clsx("absolute bottom-2 right-2 text-lg font-bold leading-none rotate-180", isRed ? "text-red-600" : "text-black")}>
              {card.rank}
              <div className="text-xs">{getSuitIcon(card.suit)}</div>
           </div>
        </>
      )}
    </motion.div>
  )
}

function getSuitIcon(suit: string) {
  switch (suit) {
    case 'hearts': return '♥'
    case 'diamonds': return '♦'
    case 'clubs': return '♣'
    case 'spades': return '♠'
    default: return '?'
  }
}
