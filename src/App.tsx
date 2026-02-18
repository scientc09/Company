import { useState, type ReactNode } from 'react'
import { MonitorPlay, Trophy, Dice5, Bomb, ArrowLeft, Wallet, Spade, LayoutGrid, Gamepad2, Club, Disc } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './index.css'

// --- Components ---
import Mines from './components/Mines'
import Dice from './components/Dice'
import Leaderboard from './components/Leaderboard'
import Blackjack from './components/Blackjack'
import Connect4 from './components/Connect4'
import Chat from './components/Chat'
import Checkers from './components/Checkers'
import Poker from './components/Poker'
import Wheel from './components/Wheel'

// --- Types ---
export type Page = 'lobby' | 'mines' | 'dice' | 'blackjack' | 'connect4' | 'checkers' | 'poker' | 'wheel' | 'leaderboard'

function App() {
  const [page, setPage] = useState<Page>('lobby')
  const [balance, setBalance] = useState(1000) // Starting MSJ Points

  const updateBalance = (amount: number) => {
    setBalance(prev => prev + amount)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-purple-500 selection:text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800 p-4 flex justify-between items-center max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('lobby')}>
          <MonitorPlay className="text-purple-500" />
          <span className="font-bold text-xl tracking-tight">MSJ<span className="text-purple-500">BET</span></span>
        </div>
        
        <div className="flex items-center gap-4">
            <button onClick={() => setPage('leaderboard')} className="p-2 hover:bg-gray-800 rounded-lg transition-colors" title="Leaderboard">
                <Trophy size={20} className={page === 'leaderboard' ? 'text-yellow-400' : 'text-gray-400'} />
            </button>
            <div className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-full border border-gray-700">
                <Wallet size={16} className="text-green-400" />
                <span className="font-mono font-bold text-green-400">{balance.toLocaleString()} MSJ</span>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-24 px-4 max-w-2xl mx-auto w-full min-h-[calc(100vh-80px)] flex flex-col justify-center">
        <AnimatePresence mode="wait">
            {page === 'lobby' && (
                <Lobby key="lobby" onSelect={setPage} />
            )}
            {page === 'mines' && (
                <GameWrapper key="mines" title="Mines" icon={<Bomb />} onBack={() => setPage('lobby')}>
                    <Mines balance={balance} updateBalance={updateBalance} />
                </GameWrapper>
            )}
            {page === 'dice' && (
                <GameWrapper key="dice" title="Dice" icon={<Dice5 />} onBack={() => setPage('lobby')}>
                    <Dice balance={balance} updateBalance={updateBalance} />
                </GameWrapper>
            )}
            {page === 'blackjack' && (
                <GameWrapper key="blackjack" title="Blackjack" icon={<Spade />} onBack={() => setPage('lobby')}>
                    <Blackjack balance={balance} updateBalance={updateBalance} />
                </GameWrapper>
            )}
            {page === 'connect4' && (
                <GameWrapper key="connect4" title="Connect 4" icon={<LayoutGrid />} onBack={() => setPage('lobby')}>
                    <Connect4 />
                </GameWrapper>
            )}
            {page === 'checkers' && (
                <GameWrapper key="checkers" title="Turkish Checkers" icon={<Gamepad2 />} onBack={() => setPage('lobby')}>
                    <Checkers />
                </GameWrapper>
            )}
            {page === 'poker' && (
                <GameWrapper key="poker" title="Poker" icon={<Club />} onBack={() => setPage('lobby')}>
                    <Poker balance={balance} updateBalance={updateBalance} />
                </GameWrapper>
            )}
            {page === 'wheel' && (
                <GameWrapper key="wheel" title="Daily Wheel" icon={<Disc />} onBack={() => setPage('lobby')}>
                    <Wheel updateBalance={updateBalance} />
                </GameWrapper>
            )}
            {page === 'leaderboard' && (
                 <GameWrapper key="leaderboard" title="Leaderboard" icon={<Trophy />} onBack={() => setPage('lobby')}>
                    <Leaderboard />
                </GameWrapper>
            )}
        </AnimatePresence>
      </main>

      {/* Chat Component */}
      <Chat />
    </div>
  )
}

// --- Sub-Components ---

function Lobby({ onSelect }: { onSelect: (p: Page) => void }) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
             <LobbyCard 
                title="Daily Wheel" 
                desc="Free MSJ points every day." 
                icon={<Disc size={32} className="text-yellow-400" />} 
                onClick={() => onSelect('wheel')}
                gradient="from-yellow-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Blackjack" 
                desc="Beat the dealer to 21." 
                icon={<Spade size={32} className="text-blue-400" />} 
                onClick={() => onSelect('blackjack')}
                gradient="from-blue-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Poker" 
                desc="Three Card Poker variant." 
                icon={<Club size={32} className="text-green-500" />} 
                onClick={() => onSelect('poker')}
                gradient="from-green-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Mines" 
                desc="Find the diamonds, avoid the bombs." 
                icon={<Bomb size={32} className="text-red-500" />} 
                onClick={() => onSelect('mines')}
                gradient="from-red-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Dice" 
                desc="Roll high or low to multiply." 
                icon={<Dice5 size={32} className="text-purple-500" />} 
                onClick={() => onSelect('dice')}
                gradient="from-purple-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Connect 4" 
                desc="Challenge a friend locally." 
                icon={<LayoutGrid size={32} className="text-blue-500" />} 
                onClick={() => onSelect('connect4')}
                gradient="from-blue-900/30 to-gray-800"
            />
            <LobbyCard 
                title="Checkers" 
                desc="Turkish Dama (Checkers)." 
                icon={<Gamepad2 size={32} className="text-orange-500" />} 
                onClick={() => onSelect('checkers')}
                gradient="from-orange-900/30 to-gray-800"
            />
        </motion.div>
    )
}

interface LobbyCardProps {
    title: string;
    desc: string;
    icon: ReactNode;
    onClick: () => void;
    gradient: string;
}

function LobbyCard({ title, desc, icon, onClick, gradient }: LobbyCardProps) {
    return (
        <button 
            onClick={onClick}
            className={`flex flex-col items-start p-6 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-700/50 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10 transition-all group text-left w-full`}
        >
            <div className="mb-4 p-3 bg-gray-900 rounded-xl border border-gray-700 group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-1">{title}</h3>
            <p className="text-sm text-gray-400">{desc}</p>
        </button>
    )
}

interface GameWrapperProps {
    children: ReactNode;
    title: string;
    icon: ReactNode;
    onBack: () => void;
}

function GameWrapper({ children, title, icon, onBack }: GameWrapperProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full"
        >
            <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
                <ArrowLeft size={18} />
                Back to Lobby
            </button>
            <div className="bg-gray-800/50 backdrop-blur border border-gray-700 rounded-3xl p-6 md:p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-700">
                    {icon}
                    <h2 className="text-2xl font-bold">{title}</h2>
                </div>
                {children}
            </div>
        </motion.div>
    )
}

export default App
