import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, X, Send } from 'lucide-react'

type Message = {
  id: string
  user: string
  text: string
  timestamp: number
  isSystem?: boolean
}

export default function Chat() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: '1', user: 'System', text: 'Welcome to MSJ BET Chat!', timestamp: Date.now(), isSystem: true },
    { id: '2', user: 'Alex', text: 'Anyone up for Checkers?', timestamp: Date.now() - 50000 },
    { id: '3', user: 'Sarah', text: 'Just won 500 on Mines!', timestamp: Date.now() - 20000 },
  ])
  const [inputText, setInputText] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isOpen])

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const newMessage: Message = {
      id: Date.now().toString(),
      user: 'You',
      text: inputText.trim(),
      timestamp: Date.now(),
    }

    setMessages(prev => [...prev, newMessage])
    setInputText('')

    // Simulate bot response
    if (Math.random() > 0.7) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          user: 'System',
          text: 'Good luck!',
          timestamp: Date.now(),
          isSystem: true
        }])
      }, 1000)
    }
  }

  return (
    <>
      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-purple-600 hover:bg-purple-500 text-white p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 active:scale-90"
      >
        <MessageSquare size={24} />
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-gray-900 border-l border-gray-800 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50 backdrop-blur">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <MessageSquare size={20} className="text-purple-500" />
                  Global Chat
                </h3>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-800 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.user === 'You' ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-baseline gap-2 mb-1 ${msg.user === 'You' ? 'flex-row-reverse' : ''}`}>
                       <span className={`text-xs font-bold ${msg.isSystem ? 'text-green-400' : 'text-gray-400'}`}>
                         {msg.user}
                       </span>
                       <span className="text-[10px] text-gray-600">
                         {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </span>
                    </div>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${
                      msg.isSystem 
                        ? 'bg-green-900/20 text-green-400 border border-green-900/50 w-full text-center' 
                        : msg.user === 'You' 
                          ? 'bg-purple-600 text-white rounded-tr-none' 
                          : 'bg-gray-800 text-gray-200 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={sendMessage} className="p-4 border-t border-gray-800 bg-gray-900">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white outline-none focus:border-purple-500 transition-colors"
                  />
                  <button 
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 text-white p-3 rounded-xl transition-colors disabled:opacity-50"
                    disabled={!inputText.trim()}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
