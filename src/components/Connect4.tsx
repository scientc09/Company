import { useState } from 'react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'

const ROWS = 6
const COLS = 7
const WIN_COUNT = 4

type Player = 1 | 2 | null // 1 = Red, 2 = Yellow

export default function Connect4() {
  const [board, setBoard] = useState<Player[][]>(
    Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  )
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1)
  const [winner, setWinner] = useState<Player | 'draw' | null>(null)
  const [winningCells, setWinningCells] = useState<[number, number][]>([])

  const dropPiece = (colIndex: number) => {
    if (winner) return

    // Find the lowest empty row in this column
    let rowIndex = -1
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!board[r][colIndex]) {
        rowIndex = r
        break
      }
    }

    if (rowIndex === -1) return // Column full

    const newBoard = board.map(row => [...row])
    newBoard[rowIndex][colIndex] = currentPlayer
    setBoard(newBoard)

    const winInfo = checkWin(newBoard, rowIndex, colIndex, currentPlayer)
    if (winInfo) {
      setWinner(currentPlayer)
      setWinningCells(winInfo)
    } else if (newBoard.every(row => row.every(cell => cell !== null))) {
      setWinner('draw')
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1)
    }
  }

  const checkWin = (board: Player[][], r: number, c: number, player: Player) => {
    // Directions: [dRow, dCol]
    const directions = [
      [0, 1],   // Horizontal
      [1, 0],   // Vertical
      [1, 1],   // Diagonal Down-Right
      [1, -1],  // Diagonal Down-Left
    ]

    for (const [dr, dc] of directions) {
      let count = 1
      const cells: [number, number][] = [[r, c]]

      // Check forward
      for (let i = 1; i < WIN_COUNT; i++) {
        const nr = r + dr * i
        const nc = c + dc * i
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) {
          count++
          cells.push([nr, nc])
        } else break
      }

      // Check backward
      for (let i = 1; i < WIN_COUNT; i++) {
        const nr = r - dr * i
        const nc = c - dc * i
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) {
          count++
          cells.push([nr, nc])
        } else break
      }

      if (count >= WIN_COUNT) return cells
    }
    return null
  }

  const resetGame = () => {
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(null)))
    setCurrentPlayer(1)
    setWinner(null)
    setWinningCells([])
  }

  return (
    <div className="flex flex-col items-center gap-6">
       <div className="flex items-center justify-between w-full max-w-md bg-gray-900 p-4 rounded-xl border border-gray-700">
          <div className={`flex items-center gap-2 ${currentPlayer === 1 ? 'opacity-100' : 'opacity-50'}`}>
             <div className="w-4 h-4 rounded-full bg-red-500" />
             <span className="font-bold text-red-500">Player 1</span>
          </div>
          <div className="font-mono text-gray-500 font-bold">VS</div>
          <div className={`flex items-center gap-2 ${currentPlayer === 2 ? 'opacity-100' : 'opacity-50'}`}>
             <span className="font-bold text-yellow-500">Player 2</span>
             <div className="w-4 h-4 rounded-full bg-yellow-500" />
          </div>
       </div>

       <div className="bg-blue-800 p-4 rounded-xl shadow-2xl border-4 border-blue-900 relative">
          <div className="grid grid-cols-7 gap-3">
             {Array.from({ length: COLS }).map((_, c) => (
                <div key={c} className="flex flex-col gap-3 group cursor-pointer" onClick={() => dropPiece(c)}>
                   {/* Drop Indicator (Hover) */}
                   <div className="h-2 w-full bg-white/0 group-hover:bg-white/20 rounded-full transition-colors mb-1" />
                   
                   {Array.from({ length: ROWS }).map((_, r) => {
                      const cell = board[r][c]
                      const isWinning = winningCells.some(([wr, wc]) => wr === r && wc === c)
                      
                      return (
                         <div key={r} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-blue-900 relative flex items-center justify-center overflow-hidden shadow-inner">
                            {cell && (
                               <motion.div
                                  initial={{ y: -200, opacity: 0 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  transition={{ type: 'spring', damping: 15 }}
                                  className={clsx(
                                     "w-full h-full rounded-full shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]",
                                     cell === 1 ? "bg-red-500" : "bg-yellow-400",
                                     isWinning && "animate-pulse ring-4 ring-white"
                                  )}
                               />
                            )}
                         </div>
                      )
                   })}
                </div>
             ))}
          </div>
       </div>

       {winner && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
             <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 p-8 rounded-2xl border border-gray-600 shadow-2xl flex flex-col items-center gap-4"
             >
                <h2 className="text-3xl font-black text-white">
                   {winner === 'draw' ? 'DRAW!' : `PLAYER ${winner} WINS!`}
                </h2>
                <button 
                   onClick={resetGame}
                   className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg"
                >
                   Play Again
                </button>
             </motion.div>
          </div>
       )}
    </div>
  )
}
