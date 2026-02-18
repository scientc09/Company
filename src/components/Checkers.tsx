import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'

type Player = 1 | 2 // 1: Red (Bottom), 2: Yellow (Top)
type Piece = { player: Player; isKing: boolean }
type Board = (Piece | null)[][]

export default function Checkers() {
    const [board, setBoard] = useState<Board>(initialBoard())
    const [turn, setTurn] = useState<Player>(1)
    const [selected, setSelected] = useState<[number, number] | null>(null)
    const [winner, setWinner] = useState<Player | null>(null)

    function initialBoard(): Board {
        const b: Board = Array.from({ length: 8 }, () => Array(8).fill(null))
        // Player 2 (Yellow) at top (rows 1, 2)
        for (let r = 1; r <= 2; r++) {
            for (let c = 0; c < 8; c++) b[r][c] = { player: 2, isKing: false }
        }
        // Player 1 (Red) at bottom (rows 5, 6)
        for (let r = 5; r <= 6; r++) {
            for (let c = 0; c < 8; c++) b[r][c] = { player: 1, isKing: false }
        }
        return b
    }

    const handleCellClick = (r: number, c: number) => {
        if (winner) return

        const piece = board[r][c]

        // Selecting a piece
        if (piece?.player === turn) {
            setSelected([r, c])
            return
        }

        // Moving a piece
        if (selected) {
            const [sr, sc] = selected
            if (isValidMove(sr, sc, r, c)) {
                executeMove(sr, sc, r, c)
            } else {
                setSelected(null)
            }
        }
    }

    const isValidMove = (sr: number, sc: number, tr: number, tc: number): boolean => {
        const piece = board[sr][sc]
        if (!piece || board[tr][tc]) return false

        const dr = tr - sr
        const dc = tc - sc

        if (piece.isKing) {
            // King moves: Any distance horizontally or vertically
            if (dr !== 0 && dc !== 0) return false // Must be straight
            const rDir = dr === 0 ? 0 : dr / Math.abs(dr)
            const cDir = dc === 0 ? 0 : dc / Math.abs(dc)
            
            // Check path is clear
            let currR = sr + rDir
            let currC = sc + cDir
            let jumpCount = 0
            while (currR !== tr || currC !== tc) {
                if (board[currR][currC]) {
                    if (board[currR][currC]?.player === turn) return false // Can't jump own
                    jumpCount++
                    if (jumpCount > 1) return false // Can only jump one at a time
                }
                currR += rDir
                currC += cDir
            }
            return true
        } else {
            // Normal move: One step forward or sideways (No backwards)
            const forward = piece.player === 1 ? -1 : 1
            const isForward = dr === forward && dc === 0
            const isSideways = dr === 0 && Math.abs(dc) === 1
            
            if (isForward || isSideways) return true

            // Jumps
            const isJumpForward = dr === forward * 2 && dc === 0
            const isJumpSideways = dr === 0 && Math.abs(dc) === 2
            
            if (isJumpForward || isJumpSideways) {
                const midR = sr + dr / 2
                const midC = sc + dc / 2
                const midPiece = board[midR][midC]
                return midPiece !== null && midPiece.player !== turn
            }
        }
        return false
    }

    const executeMove = (sr: number, sc: number, tr: number, tc: number) => {
        const newBoard = board.map(row => [...row])
        const piece = { ...newBoard[sr][sc]! }
        
        // Handle jump removal
        const dr = tr - sr
        const dc = tc - sc
        if (Math.abs(dr) >= 2 || Math.abs(dc) >= 2) {
            // King jump or normal jump
            const rDir = dr === 0 ? 0 : dr / Math.abs(dr)
            const cDir = dc === 0 ? 0 : dc / Math.abs(dc)
            let currR = sr + rDir
            let currC = sc + cDir
            while (currR !== tr || currC !== tc) {
                newBoard[currR][currC] = null
                currR += rDir
                currC += cDir
            }
        }

        // Move piece
        newBoard[sr][sc] = null
        
        // Promotion
        if ((piece.player === 1 && tr === 0) || (piece.player === 2 && tr === 7)) {
            piece.isKing = true
        }
        
        newBoard[tr][tc] = piece
        setBoard(newBoard)
        setSelected(null)
        setTurn(turn === 1 ? 2 : 1)
        
        // Check win condition (no pieces left for other player)
        checkWinner(newBoard)
    }

    const checkWinner = (b: Board) => {
        const p1Exists = b.some(row => row.some(p => p?.player === 1))
        const p2Exists = b.some(row => row.some(p => p?.player === 2))
        if (!p1Exists) setWinner(2)
        if (!p2Exists) setWinner(1)
    }

    return (
        <div className="flex flex-col items-center gap-6 select-none">
            <div className="flex justify-between w-full max-w-sm px-4 py-2 bg-gray-900 rounded-lg border border-gray-700">
                 <div className={clsx("font-bold transition-opacity", turn === 1 ? "text-red-500" : "opacity-30")}>Player 1 (Red)</div>
                 <div className={clsx("font-bold transition-opacity", turn === 2 ? "text-yellow-500" : "opacity-30")}>Player 2 (Yellow)</div>
            </div>

            <div className="bg-amber-900/40 p-2 rounded-lg border-4 border-amber-950 shadow-2xl">
                <div className="grid grid-cols-8 gap-1 bg-amber-950">
                    {board.map((row, r) => row.map((piece, c) => (
                        <div 
                            key={`${r}-${c}`}
                            onClick={() => handleCellClick(r, c)}
                            className={clsx(
                                "w-10 h-10 md:w-12 md:h-12 flex items-center justify-center transition-all cursor-pointer",
                                (r + c) % 2 === 0 ? "bg-amber-100/10" : "bg-amber-900/20",
                                selected?.[0] === r && selected?.[1] === c && "ring-2 ring-white z-10 scale-110 shadow-lg"
                            )}
                        >
                            <AnimatePresence>
                                {piece && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className={clsx(
                                            "w-8 h-8 md:w-10 md:h-10 rounded-full shadow-lg flex items-center justify-center border-2",
                                            piece.player === 1 ? "bg-red-600 border-red-400" : "bg-yellow-500 border-yellow-300",
                                            piece.isKing && "ring-4 ring-white/50"
                                        )}
                                    >
                                        {piece.isKing && <span className="text-white text-xs font-black">KING</span>}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )))}
                </div>
            </div>

            {winner && (
                <div className="text-2xl font-black text-white animate-bounce">
                    PLAYER {winner} WINS!
                </div>
            )}
            
            <button 
                onClick={() => { setBoard(initialBoard()); setWinner(null); setTurn(1); }}
                className="text-xs text-gray-500 hover:text-white underline"
            >
                Reset Board
            </button>
        </div>
    )
}
