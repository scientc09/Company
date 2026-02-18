import { Trophy, Medal, User } from 'lucide-react'

const MOCK_DATA = [
    { name: "Alex Chen", score: 15400, rank: 1 },
    { name: "Sarah Kim", score: 12250, rank: 2 },
    { name: "Mike Johnson", score: 9800, rank: 3 },
    { name: "Jessica Wu", score: 8500, rank: 4 },
    { name: "David Lee", score: 7200, rank: 5 },
    { name: "Emily Davis", score: 6400, rank: 6 },
    { name: "Chris Brown", score: 5100, rank: 7 },
    { name: "Katie Wilson", score: 4300, rank: 8 },
    { name: "Tom Clark", score: 3200, rank: 9 },
    { name: "Anna White", score: 2100, rank: 10 },
]

export default function Leaderboard() {
    return (
        <div className="flex flex-col gap-4">
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-6 rounded-2xl border border-yellow-500/30 flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <div className="bg-yellow-500 p-3 rounded-full text-black">
                        <Trophy size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-xl text-yellow-400">Current Leader</h3>
                        <p className="text-white font-mono text-lg">{MOCK_DATA[0].name}</p>
                    </div>
                </div>
                <div className="text-right">
                    <span className="block text-xs text-yellow-400/70 uppercase font-bold tracking-wider">High Score</span>
                    <span className="font-black text-3xl text-yellow-400">{MOCK_DATA[0].score.toLocaleString()}</span>
                </div>
            </div>

            <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-700">
                <table className="w-full text-left">
                    <thead className="bg-gray-800 text-gray-400 text-xs uppercase font-bold tracking-wider">
                        <tr>
                            <th className="p-4 w-16 text-center">#</th>
                            <th className="p-4">Student</th>
                            <th className="p-4 text-right">MSJ Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        {MOCK_DATA.map((user, i) => (
                            <tr key={i} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                                <td className="p-4 text-center">
                                    {user.rank === 1 && <Medal size={20} className="text-yellow-400 mx-auto" />}
                                    {user.rank === 2 && <Medal size={20} className="text-gray-300 mx-auto" />}
                                    {user.rank === 3 && <Medal size={20} className="text-amber-600 mx-auto" />}
                                    {user.rank > 3 && <span className="text-gray-500 font-mono font-bold">{user.rank}</span>}
                                </td>
                                <td className="p-4 font-medium flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-gray-400">
                                        <User size={14} />
                                    </div>
                                    {user.name}
                                </td>
                                <td className="p-4 text-right font-mono text-green-400 font-bold">
                                    {user.score.toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
