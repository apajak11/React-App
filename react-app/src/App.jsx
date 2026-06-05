import { useState, useEffect } from 'react'

const SHEET_URL = "https://script.google.com/macros/s/AKfycbw5scoRwj4Vd-J0m5fEItqncPLEgT53cJkTCfj3muN6El7wz6PcROZDMA-oW2S5Bf8hLg/exec"

export default function App() {
  // Application Data States
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Interactive Feature States
  const [activeTeamIndex, setActiveTeamIndex] = useState(0)
  const [favorites, setFavorites] = useState([]) // Stores full player objects now
  const [prediction, setPrediction] = useState("")

  // Fetch data using JSONP injection pattern
  useEffect(() => {
    const callbackName = 'nbaCallback_' + Date.now()
    const script = document.createElement('script')

    script.src = `${SHEET_URL}?callback=${callbackName}`
    script.onerror = () => {
      setError('Failed to load NBA Finals data. Check your script URL.')
      setLoading(false)
    }

    window[callbackName] = (data) => {
      try {
        const rawTeams = data.teams || data.cards || data;
        if (!Array.isArray(rawTeams)) throw new Error("Data structure missing recognizable team roster array.")
        
        const formatted = rawTeams.map((team, tIdx) => ({
          name: team.name || `Team ${tIdx + 1}`,
          players: (team.players || []).map((player, pIdx) => {
            // Helper to find object keys case-insensitively
            const getProp = (obj, targetKey, fallback) => {
              const foundKey = Object.keys(obj).find(k => k.toLowerCase() === targetKey.toLowerCase());
              return foundKey !== undefined ? obj[foundKey] : fallback;
            };

            return {
              // Fallback to combinations if direct matching fails
              id: String(getProp(player, 'id', getProp(player, 'player_id', `p-${tIdx}-${pIdx}`))),
              name: String(getProp(player, 'name', 'Unknown Player')),
              position: String(getProp(player, 'position', 'G/F')),
              ppg: Number(getProp(player, 'ppg', getProp(player, 'pts', 0))),
              rpg: Number(getProp(player, 'rpg', getProp(player, 'reb', 0))),
              apg: Number(getProp(player, 'apg', getProp(player, 'ast', 0))),
              teamName: team.name || "Unknown"
            };
          })
        }))
        
        setTeams(formatted)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
        if (window[callbackName]) delete window[callbackName]
        if (document.body.contains(script)) document.body.removeChild(script)
      }
    }

    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) document.body.removeChild(script)
      delete window[callbackName]
    }
  }, [])

  // Favorite toggling handler (stores full objects for easy rendering later)
  function toggleFavorite(player) {
    const isAlreadyFav = favorites.some(fav => fav.id === player.id)
    if (isAlreadyFav) {
      setFavorites(favorites.filter(fav => fav.id !== player.id))
    } else {
      setFavorites([...favorites, player])
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
        <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-16 text-center shadow-2xl">
          <p className="text-amber-500 text-xs tracking-[0.25em] uppercase mb-3 animate-pulse">Loading</p>
          <p className="text-slate-400 text-sm font-light">Scouting team rosters & analytics…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
        <div className="bg-slate-900 border border-red-500/30 rounded-2xl p-16 text-center max-w-md shadow-2xl">
          <p className="text-red-500 text-xs tracking-widest uppercase mb-3 font-bold">Connection Error</p>
          <p className="text-slate-300 text-sm leading-relaxed">{error}</p>
        </div>
      </div>
    )
  }

  const currentTeam = teams[activeTeamIndex]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 font-sans antialiased pb-20">
      
      {/* Top Finals Header */}
      <header className="border-b border-amber-500/20 bg-black/40 backdrop-blur-md py-5 px-6 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">
              NBA FINALS
            </span>
            <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded font-extrabold uppercase tracking-wider">
              Matchup App
            </span>
          </div>

          {/* Quick Stats Panel */}
          <div className="flex items-center gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-400">
              ⭐ Favorites List: <span className="text-amber-400 font-bold">{favorites.length} Saved</span>
            </div>
            <div className="bg-slate-900 border border-amber-500/30 rounded-lg px-3 py-1.5 text-amber-400 font-medium">
              Prediction: <span className="text-white italic font-normal">{prediction || "Undecided"}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Management Controls Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Team Switcher Tabs */}
          <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-center backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">Select Active View</p>
            <div className="flex gap-3">
              {teams.map((team, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTeamIndex(index)}
                  className={`flex-1 text-center py-4 px-4 rounded-xl border font-bold text-base transition-all duration-200 shadow-md ${
                    index === activeTeamIndex 
                      ? 'border-amber-500 bg-amber-500/10 text-amber-400 shadow-amber-500/5' 
                      : 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {team.name}
                </button>
              ))}
            </div>
          </div>

          {/* Winner Prediction Board */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">Predict Trophy Winner</p>
            <div className="flex flex-col gap-2">
              <select 
                value={prediction}
                onChange={(e) => setPrediction(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
              >
                <option value="" disabled>Select champion outcome...</option>
                {teams.map((team, idx) => (
                  <option key={`sweep-${idx}`} value={`${team.name} Sweeps`}>{team.name} (4-0 Sweep)</option>
                ))}
                {teams.map((team, idx) => (
                  <option key={`5g-${idx}`} value={`${team.name} in 5`}>{team.name} (In 5 Games)</option>
                ))}
                {teams.map((team, idx) => (
                  <option key={`6g-${idx}`} value={`${team.name} in 6`}>{team.name} (In 6 Games)</option>
                ))}
                {teams.map((team, idx) => (
                  <option key={`7g-${idx}`} value={`${team.name} in 7`}>{team.name} (In 7 Games)</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Big Showcase Prediction Billboard */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-600/[0.03] to-transparent border border-amber-500/20 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-sm">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-500 mb-1">Your Official Championship Pick</p>
            <h3 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase drop-shadow-md">
              {prediction ? (
                <span>
                  🏆 <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">{prediction.split(' ')[0]}</span>
                  <span className="text-slate-400 font-light"> {prediction.substring(prediction.indexOf(' '))}</span>
                </span>
              ) : (
                <span className="text-slate-500 font-medium normal-case italic text-xl sm:text-2xl">Lock in your series forecast above…</span>
              )}
            </h3>
          </div>
          {prediction && (
            <button 
              onClick={() => setPrediction("")}
              className="text-[11px] font-bold tracking-wider uppercase text-slate-400 hover:text-red-400 bg-slate-950/60 border border-slate-800 hover:border-red-500/20 px-4 py-2 rounded-xl transition-all duration-150 self-end sm:self-center"
            >
              Reset Pick
            </button>
          )}
        </div>

        {/* Selected Roster Section */}
        {currentTeam && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-3xl font-black uppercase tracking-tight text-white">
                {currentTeam.name} <span className="font-light text-slate-500">Roster</span>
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-slate-800 to-transparent" />
            </div>

            {/* Players Grid Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {currentTeam.players.map((player) => {
                const isFav = favorites.some(fav => fav.id === player.id)
                return (
                  <div 
                    key={player.id} 
                    className="bg-slate-900/90 border border-slate-800 hover:border-slate-700/70 rounded-2xl p-5 transition-all duration-200 shadow-lg relative group overflow-hidden"
                  >
                    <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-amber-500/[0.02] group-hover:bg-amber-500/[0.04] rounded-full transition-all duration-300" />
                    
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div>
                        <h4 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors duration-150 tracking-tight">
                          {player.name}
                        </h4>
                        <span className="inline-block text-[11px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {player.position}
                        </span>
                      </div>

                      {/* Favorite Button Action */}
                      <button 
                        onClick={() => toggleFavorite(player)}
                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                        title={isFav ? "Remove from Favorites" : "Add to Favorites"}
                      >
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          fill={isFav ? "#f59e0b" : "none"} 
                          viewBox="0 0 24 24" 
                          strokeWidth="1.5" 
                          stroke={isFav ? "#f59e0b" : "#64748b"} 
                          className="w-5 h-5 transition-colors duration-150"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499c.151-.326.621-.326.772 0l2.035 4.397a.45.45 0 00.34.31l4.744.555c.364.043.51.493.248.74l-3.417 3.292a.45.45 0 00-.129.397l1.01 4.707c.078.362-.307.643-.627.453l-4.145-2.227a.45.45 0 00-.417 0l-4.145 2.227c-.32.19-.705-.091-.627-.453l1.01-4.707a.45.45 0 00-.13-.397L3.036 10.82c-.262-.247-.116-.697.248-.74l4.744-.555a.45.45 0 00.34-.31l2.035-4.397z" />
                        </svg>
                      </button>
                    </div>

                    {/* Stats Dashboard Layout */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-950/70 rounded-xl p-3 text-center border border-slate-800/60 relative z-10">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">PPG</span>
                        <span className="text-base font-extrabold text-amber-400">{player.ppg}</span>
                      </div>
                      <div className="border-x border-slate-800/80">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">RPG</span>
                        <span className="text-base font-extrabold text-slate-200">{player.rpg}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">APG</span>
                        <span className="text-base font-extrabold text-slate-200">{player.apg}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Dynamic Favorites Showcase List */}
        <div className="pt-6 border-t border-slate-800/80">
          <div className="flex items-center space-x-4 mb-6">
            <h2 className="text-2xl font-black uppercase tracking-tight text-amber-400">
              ⭐ My Star Favorites 
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-amber-500/20 to-transparent" />
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-8 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800 p-6">
              <p className="text-slate-500 text-sm italic">No favorited players selected yet. Tap the star icon on any player card above to bookmark them!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((favPlayer) => (
                <div key={favPlayer.id} className="bg-slate-950/80 border border-amber-500/20 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-white text-sm">{favPlayer.name}</h5>
                    <p className="text-[11px] text-slate-400">
                      {favPlayer.teamName} • <span className="text-amber-400 font-medium">{favPlayer.ppg} PPG</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => toggleFavorite(favPlayer)}
                    className="text-xs text-red-400/70 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2 py-1 rounded transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}