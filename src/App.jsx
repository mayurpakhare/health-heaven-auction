import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import {
  Trophy,
  Users,
  Gavel,
  Shield,
  Eye,
  LogOut,
  Plus,
  CheckCircle2,
  Clock,
  Shuffle,
  RotateCcw,
  Undo2,
  Search,
  TrendingUp,
  Wallet,
  AlertCircle,
  UserCheck,
  Sparkles,
  Wifi,
  WifiOff,
  Lock
} from 'lucide-react';

// ============================================================================
// 1. FIREBASE REAL-TIME CONFIG (Your live-cricket-auction credentials)
// ============================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAWKMOXyOFjqqCkY6g8BzCkMjoyQQsR8LA",
  authDomain: "live-cricket-auction.firebaseapp.com",
  databaseURL: "https://live-cricket-auction-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "live-cricket-auction",
  storageBucket: "live-cricket-auction.firebasestorage.app",
  messagingSenderId: "906734290658",
  appId: "1:906734290658:web:468bdaf2e66c43f12140bb"
};

let db = null;
const isFirebaseConfigured = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL
);

if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApps()[0];
    db = getDatabase(app);
  } catch (err) {
    console.error("Firebase init error:", err);
  }
}

// ============================================================================
// 2. INITIAL AUCTION DATA (Teams, Groups A-F, & 30 Players)
// ============================================================================
const GROUP_BASE_PRICES = {
  A: 500,
  B: 400,
  C: 300,
  D: 200,
  E: 100,
  F: 50
};

const INITIAL_TEAMS = [
  {
    id: 'team-1',
    name: 'Power Hitters',
    captain: 'Jayesh Baviskar',
    purse: 2500,
    color: 'from-amber-500 to-yellow-600',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  },
  {
    id: 'team-2',
    name: 'Muscle Strikers',
    captain: 'Aryan Pinto',
    purse: 2500,
    color: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  },
  {
    id: 'team-3',
    name: 'Iron Warriors',
    captain: 'Kshitij Khankar',
    purse: 2500,
    color: 'from-blue-500 to-indigo-600',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
  },
  {
    id: 'team-4',
    name: 'Fitness Fighters',
    captain: 'Ujwal Gehlot',
    purse: 2500,
    color: 'from-purple-500 to-pink-600',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
  },
  {
    id: 'team-5',
    name: 'Strength Smashers',
    captain: 'Saurabh Kudale',
    purse: 2500,
    color: 'from-rose-500 to-red-600',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
  }
];

const INITIAL_PLAYERS = [
  // Group A (Base: 500)
  { id: 'p-1', name: 'Yashraj Jadhav', group: 'A', role: 'All-Rounder', bat: 88, bowl: 84, fit: 90, specialty: 'Explosive Top-Order', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-2', name: 'Khemu Rathod', group: 'A', role: 'Batsman', bat: 90, bowl: 55, fit: 86, specialty: 'Power Hitter', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-3', name: 'Aryan Rao', group: 'A', role: 'All-Rounder', bat: 85, bowl: 86, fit: 92, specialty: 'Death Overs Specialist', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-4', name: 'Sanket Hole', group: 'A', role: 'Bowler', bat: 60, bowl: 91, fit: 89, specialty: 'Strike Pace Bowler', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-5', name: 'Kunal Tajane', group: 'A', role: 'Batsman', bat: 89, bowl: 62, fit: 88, specialty: 'Anchor & Finisher', status: 'available', soldTo: null, soldPrice: 0 },

  // Group B (Base: 400)
  { id: 'p-6', name: 'Arya Jadhav', group: 'B', role: 'All-Rounder', bat: 82, bowl: 80, fit: 87, specialty: 'Balanced All-Rounder', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-7', name: 'Omkar Gadade', group: 'B', role: 'All-Rounder', bat: 81, bowl: 83, fit: 88, specialty: 'Utility All-Rounder', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-8', name: 'Varad Gupta', group: 'B', role: 'Batsman', bat: 84, bowl: 58, fit: 85, specialty: 'Clean Striker', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-9', name: 'Mayur Pakhare', group: 'B', role: 'All-Rounder', bat: 80, bowl: 85, fit: 91, specialty: 'High-Fitness All-Rounder', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-10', name: 'Yash Gosavi', group: 'B', role: 'Bowler', bat: 62, bowl: 86, fit: 86, specialty: 'Swing & Seam', status: 'available', soldTo: null, soldPrice: 0 },

  // Group C (Base: 300)
  { id: 'p-11', name: 'Kishor Khedekar', group: 'C', role: 'All-Rounder', bat: 78, bowl: 79, fit: 84, specialty: 'Middle-Order Stabilizer', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-12', name: 'Tushar Jagtap', group: 'C', role: 'Batsman', bat: 81, bowl: 54, fit: 82, specialty: 'Boundary Hitter', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-13', name: 'Shubham Pakhare', group: 'C', role: 'Bowler', bat: 58, bowl: 83, fit: 87, specialty: 'Economical Spell', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-14', name: 'Ravi Gehlot', group: 'C', role: 'All-Rounder', bat: 77, bowl: 80, fit: 85, specialty: 'Spin & Lower-Order Hit', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-15', name: 'Rushabh Satav', group: 'C', role: 'Batsman', bat: 80, bowl: 60, fit: 84, specialty: 'Quick Run Scorer', status: 'available', soldTo: null, soldPrice: 0 },

  // Group D (Base: 200)
  { id: 'p-16', name: 'Sagar Zende', group: 'D', role: 'Bowler', bat: 55, bowl: 80, fit: 83, specialty: 'Line & Length', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-17', name: 'Chinmay Sadvilkar', group: 'D', role: 'Batsman', bat: 78, bowl: 52, fit: 82, specialty: 'Top-Order Support', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-18', name: 'Manoj Choudhary', group: 'D', role: 'All-Rounder', bat: 74, bowl: 76, fit: 81, specialty: 'Dependable Fielder', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-19', name: 'Siddhant Kore', group: 'D', role: 'Bowler', bat: 56, bowl: 79, fit: 84, specialty: 'Change-Up Bowler', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-20', name: 'Swapnil Hole', group: 'D', role: 'All-Rounder', bat: 75, bowl: 77, fit: 85, specialty: 'Agile Fielder & Batter', status: 'available', soldTo: null, soldPrice: 0 },

  // Group E (Base: 100)
  { id: 'p-21', name: 'Chetan Cheke', group: 'E', role: 'Batsman', bat: 74, bowl: 50, fit: 80, specialty: 'Late-Order Finisher', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-22', name: 'Mohan Sir', group: 'E', role: 'All-Rounder', bat: 72, bowl: 74, fit: 88, specialty: 'Veteran Tactician', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-23', name: 'Shourya Tamhane', group: 'E', role: 'Batsman', bat: 75, bowl: 55, fit: 83, specialty: 'Energetic Runner', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-24', name: 'Pranav Deshpande', group: 'E', role: 'Bowler', bat: 52, bowl: 76, fit: 81, specialty: 'Middle-Overs Control', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-25', name: 'Atharva Hingane', group: 'E', role: 'All-Rounder', bat: 71, bowl: 73, fit: 82, specialty: 'Utility Player', status: 'available', soldTo: null, soldPrice: 0 },

  // Group F (Base: 50)
  { id: 'p-26', name: 'Chaityna Waghmare', group: 'F', role: 'Batsman', bat: 70, bowl: 48, fit: 79, specialty: 'Steady Batter', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-27', name: 'Vivek Sir', group: 'F', role: 'All-Rounder', bat: 70, bowl: 71, fit: 85, specialty: 'Experienced Anchor', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-28', name: 'Vishal Amble', group: 'F', role: 'Bowler', bat: 50, bowl: 73, fit: 80, specialty: 'Support Bowler', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-29', name: 'Akhil Bhajni', group: 'F', role: 'All-Rounder', bat: 68, bowl: 70, fit: 81, specialty: 'Quick Fielding', status: 'available', soldTo: null, soldPrice: 0 },
  { id: 'p-30', name: 'Neeraj Sarawade', group: 'F', role: 'Batsman', bat: 69, bowl: 50, fit: 79, specialty: 'Consistent Contact', status: 'available', soldTo: null, soldPrice: 0 }
];

const DEFAULT_STATE = {
  teams: INITIAL_TEAMS,
  players: INITIAL_PLAYERS,
  activePlayerId: 'p-1',
  currentBid: 500,
  highestBidderId: null,
  bidStarted: false,
  pastStates: [],
  logs: [
    {
      id: 'init-1',
      time: 'Auction Ready',
      text: 'Health Heaven Cricket Auction initialized. 5 Teams, 30 Players across Groups A–F.'
    }
  ]
};

// Creates a clean snapshot of auction state without nested pastStates
function createSnapshot(state) {
  return {
    teams: state.teams,
    players: state.players,
    activePlayerId: state.activePlayerId,
    currentBid: state.currentBid,
    highestBidderId: state.highestBidderId,
    bidStarted: state.bidStarted,
    logs: state.logs
  };
}

// ============================================================================
// 3. CUSTOM BRAND LOGO COMPONENT (Health Heaven Kettlebell & Lightning)
// ============================================================================
function BrandLogo({ size = 'md' }) {
  const dims = size === 'lg' ? 'w-16 h-16' : 'w-11 h-11';
  return (
    <div className={`relative ${dims} rounded-2xl bg-gradient-to-br from-slate-900 via-zinc-900 to-black border border-amber-500/40 shadow-lg shadow-amber-500/10 flex items-center justify-center overflow-hidden shrink-0`}>
      <svg viewBox="0 0 100 100" className="w-full h-full p-1">
        <defs>
          <radialGradient id="hhGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#hhGlow)" />
        <path d="M18 14 L26 34 L19 36 L27 56" stroke="#bae6fd" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M82 14 L74 34 L81 36 L73 56" stroke="#bae6fd" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M35 34 C35 16, 65 16, 65 34" stroke="#52525b" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="60" r="27" fill="#18181b" stroke="#f59e0b" strokeWidth="2.5" />
        <circle cx="50" cy="60" r="21" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" />
        <text x="50" y="68" textAnchor="middle" fill="#fbbf24" fontSize="24" fontWeight="900" fontFamily="sans-serif">
          H
        </text>
      </svg>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loginRole, setLoginRole] = useState('captain');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [auctionState, setAuctionState] = useState(DEFAULT_STATE);
  const [isSynced, setIsSynced] = useState(false);

  const [activeTab, setActiveTab] = useState('live');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!db) return;
    const auctionRef = ref(db, 'auctionState');
    const unsubscribe = onValue(
      auctionRef,
      (snapshot) => {
        const val = snapshot.val();
        if (val) {
          setAuctionState({
            ...DEFAULT_STATE,
            ...val,
            teams: val.teams || INITIAL_TEAMS,
            players: val.players || INITIAL_PLAYERS,
            pastStates: val.pastStates || [],
            logs: val.logs || DEFAULT_STATE.logs
          });
        } else {
          set(auctionRef, DEFAULT_STATE);
        }
        setIsSynced(true);
      },
      (error) => {
        console.error('Firebase sync error:', error);
        setIsSynced(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const updateAuction = (updater, recordHistory = false) => {
    setAuctionState((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      const nextPastStates = recordHistory
        ? [...(prev.pastStates || []).slice(-24), createSnapshot(prev)]
        : nextRaw.pastStates || prev.pastStates || [];

      const next = {
        ...nextRaw,
        pastStates: nextPastStates
      };

      if (db) {
        set(ref(db, 'auctionState'), next).catch((err) =>
          console.error('Failed to write to Firebase:', err)
        );
      }
      return next;
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const u = username.trim();
    const p = password.trim();

    if (loginRole === 'admin') {
      if (u === 'admin' && p === 'admin') {
        setUser({ role: 'admin', label: 'Auction Admin' });
        setLoginError('');
      } else {
        setLoginError('Invalid Admin credentials.');
      }
    } else if (loginRole === 'captain') {
      if (u === 'captain' && p === 'team2026') {
        setUser({ role: 'captain', label: 'Team Captain' });
        setLoginError('');
      } else {
        setLoginError('Invalid Captain credentials.');
      }
    } else if (loginRole === 'spectator') {
      if (u === 'auction' && p === 'auction') {
        setUser({ role: 'spectator', label: 'Live Spectator' });
        setLoginError('');
      } else {
        setLoginError('Invalid Spectator credentials.');
      }
    }
  };

  const switchLoginTab = (role) => {
    setLoginRole(role);
    setLoginError('');
    setUsername('');
    setPassword('');
  };

  const {
    teams,
    players,
    activePlayerId,
    currentBid,
    highestBidderId,
    bidStarted,
    pastStates = [],
    logs
  } = auctionState;

  const activePlayer = useMemo(
    () => players.find((p) => p.id === activePlayerId) || null,
    [players, activePlayerId]
  );

  const highestBidderTeam = useMemo(
    () => teams.find((t) => t.id === highestBidderId) || null,
    [teams, highestBidderId]
  );

  const hasPickedFromGroup = (teamId, group) => {
    return players.some((p) => p.status === 'sold' && p.soldTo === teamId && p.group === group);
  };

  const getMinReserveNeeded = (teamId, excludeGroup = null) => {
    const groups = ['A', 'B', 'C', 'D', 'E', 'F'];
    let reserve = 0;
    for (const g of groups) {
      if (g === excludeGroup) continue;
      if (!hasPickedFromGroup(teamId, g)) {
        reserve += GROUP_BASE_PRICES[g];
      }
    }
    return reserve;
  };

  const getMaxSafeBid = (team) => {
    if (!activePlayer) return 0;
    const reserve = getMinReserveNeeded(team.id, activePlayer.group);
    return Math.max(0, team.purse - reserve);
  };

  const selectPlayerForBlock = (player) => {
    if (user?.role !== 'admin' || player.status === 'sold') return;
    const base = GROUP_BASE_PRICES[player.group];
    updateAuction(
      (prev) => ({
        ...prev,
        activePlayerId: player.id,
        currentBid: base,
        highestBidderId: null,
        bidStarted: false,
        logs: [
          {
            id: `log-${Date.now()}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: `${player.name} (Group ${player.group}) is now on the auction block at Base Price ${base} pts.`
          },
          ...prev.logs
        ]
      }),
      true
    );
  };

  const placeBidForTeam = (teamId) => {
    if (user?.role !== 'admin' || !activePlayer || activePlayer.status === 'sold') return;
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;

    if (hasPickedFromGroup(teamId, activePlayer.group)) return;

    const nextBid = bidStarted ? currentBid + 50 : GROUP_BASE_PRICES[activePlayer.group];
    if (team.purse < nextBid) return;

    updateAuction(
      (prev) => ({
        ...prev,
        currentBid: nextBid,
        highestBidderId: teamId,
        bidStarted: true,
        logs: [
          {
            id: `log-${Date.now()}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: `${team.name} (${team.captain}) bid ${nextBid} pts for ${activePlayer.name}.`
          },
          ...prev.logs
        ]
      }),
      true
    );
  };

  const sellActivePlayer = () => {
    if (user?.role !== 'admin' || !activePlayer || !highestBidderId || activePlayer.status === 'sold') {
      return;
    }

    const winner = teams.find((t) => t.id === highestBidderId);
    if (!winner) return;

    updateAuction(
      (prev) => {
        const updatedPlayers = prev.players.map((p) =>
          p.id === activePlayer.id
            ? { ...p, status: 'sold', soldTo: winner.id, soldPrice: prev.currentBid }
            : p
        );

        const updatedTeams = prev.teams.map((t) =>
          t.id === winner.id ? { ...t, purse: Math.max(0, t.purse - prev.currentBid) } : t
        );

        const nextAvailable =
          updatedPlayers.find((p) => p.group === activePlayer.group && p.status === 'available') ||
          updatedPlayers.find((p) => p.status === 'available') ||
          null;

        return {
          ...prev,
          players: updatedPlayers,
          teams: updatedTeams,
          activePlayerId: nextAvailable ? nextAvailable.id : null,
          currentBid: nextAvailable ? GROUP_BASE_PRICES[nextAvailable.group] : 0,
          highestBidderId: null,
          bidStarted: false,
          logs: [
            {
              id: `log-${Date.now()}`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              text: `SOLD! ${activePlayer.name} (Group ${activePlayer.group}) sold to ${winner.name} for ${prev.currentBid} pts.`
            },
            ...prev.logs
          ]
        };
      },
      true
    );
  };

  const autoAllotGroupRemaining = (group) => {
    if (user?.role !== 'admin') return;

    const availableInGroup = players.filter((p) => p.group === group && p.status === 'available');
    const eligibleTeams = teams.filter((t) => !hasPickedFromGroup(t.id, group));

    if (availableInGroup.length === 0 || eligibleTeams.length === 0) return;

    const basePrice = GROUP_BASE_PRICES[group];
    const shuffledPlayers = [...availableInGroup].sort(() => Math.random() - 0.5);
    const shuffledTeams = [...eligibleTeams].sort(() => Math.random() - 0.5);

    const assignments = [];
    const count = Math.min(shuffledPlayers.length, shuffledTeams.length);

    for (let i = 0; i < count; i++) {
      const team = shuffledTeams[i];
      const player = shuffledPlayers[i];
      const chargedPrice = team.purse >= basePrice ? basePrice : team.purse;
      assignments.push({ team, player, chargedPrice });
    }

    updateAuction(
      (prev) => {
        const updatedPlayers = prev.players.map((p) => {
          const match = assignments.find((a) => a.player.id === p.id);
          return match
            ? { ...p, status: 'sold', soldTo: match.team.id, soldPrice: match.chargedPrice }
            : p;
        });

        const updatedTeams = prev.teams.map((t) => {
          const match = assignments.find((a) => a.team.id === t.id);
          return match ? { ...t, purse: Math.max(0, t.purse - match.chargedPrice) } : t;
        });

        const nextAvailable = updatedPlayers.find((p) => p.status === 'available') || null;
        const newLogs = assignments.map((a, idx) => ({
          id: `log-${Date.now()}-${idx}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: `AUTO-ALLOT (Group ${group}): ${a.player.name} assigned to ${a.team.name} at ${a.chargedPrice} pts.`
        }));

        return {
          ...prev,
          players: updatedPlayers,
          teams: updatedTeams,
          activePlayerId: nextAvailable ? nextAvailable.id : null,
          currentBid: nextAvailable ? GROUP_BASE_PRICES[nextAvailable.group] : 0,
          highestBidderId: null,
          bidStarted: false,
          logs: [...newLogs, ...prev.logs]
        };
      },
      true
    );
  };

  const undoLastAction = () => {
    if (user?.role !== 'admin' || !pastStates || pastStates.length === 0) return;
    const previousSnapshot = pastStates[pastStates.length - 1];
    const remainingHistory = pastStates.slice(0, -1);

    updateAuction({
      ...previousSnapshot,
      pastStates: remainingHistory,
      logs: [
        {
          id: `undo-${Date.now()}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: 'UNDO: Reverted last Admin auction action.'
        },
        ...(previousSnapshot.logs || [])
      ]
    });
  };

  const resetEntireAuction = () => {
    if (user?.role !== 'admin') return;
    updateAuction({
      ...DEFAULT_STATE,
      pastStates: [],
      logs: [
        {
          id: `reset-${Date.now()}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: 'Auction reset by Admin. All purses restored to 2500 pts.'
        }
      ]
    });
  };

  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      const matchGroup = groupFilter === 'ALL' || p.group === groupFilter;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'LIVE' && p.id === activePlayerId && p.status === 'available') ||
        (statusFilter === 'AVAILABLE' && p.status === 'available') ||
        (statusFilter === 'SOLD' && p.status === 'sold');
      const matchQuery =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.specialty.toLowerCase().includes(searchQuery.toLowerCase());
      return matchGroup && matchStatus && matchQuery;
    });
  }, [players, groupFilter, statusFilter, searchQuery, activePlayerId]);

  const totalSoldCount = players.filter((p) => p.status === 'sold').length;
  const totalRemainingCount = players.length - totalSoldCount;

  // ============================================================================
  // 5. LOGIN SCREEN (No credentials or hints displayed)
  // ============================================================================
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo size="lg" />
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              Health Heaven Auction
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Live Cricket League Player Draft &amp; Bidding Arena
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => switchLoginTab('captain')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                loginRole === 'captain'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Captain
            </button>
            <button
              type="button"
              onClick={() => switchLoginTab('spectator')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                loginRole === 'spectator'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Spectator
            </button>
            <button
              type="button"
              onClick={() => switchLoginTab('admin')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                loginRole === 'admin'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Gavel className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition cursor-pointer"
            >
              Enter Live Auction
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 6. MAIN DASHBOARD (Admin, Captain, & Spectator Views)
  // ============================================================================
  const isAdmin = user.role === 'admin';
  const isSpectator = user.role === 'spectator';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg text-white tracking-tight">
                  Health Heaven Cricket Auction
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    isSynced
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {isSynced ? (
                    <>
                      <Wifi className="w-3 h-3" /> Live Sync
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3" /> Local Preview
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                5 Captains • 30 Players • Groups A–F • 2,500 Pts Purse
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                isAdmin
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : isSpectator
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {isAdmin ? (
                <Gavel className="w-3.5 h-3.5" />
              ) : isSpectator ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <Shield className="w-3.5 h-3.5" />
              )}
              <span>{user.label}</span>
              {isSpectator && <span className="text-[10px] opacity-75">(Read-Only)</span>}
            </div>

            <button
              onClick={() => setUser(null)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 overflow-x-auto pb-2.5">
          <button
            onClick={() => setActiveTab('live')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
              activeTab === 'live'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Gavel className="w-3.5 h-3.5" />
            Live Auction Stage
          </button>

          <button
            onClick={() => setActiveTab('teams')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
              activeTab === 'teams'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Captain Squads ({totalSoldCount}/30 Picked)
          </button>

          <button
            onClick={() => setActiveTab('players')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
              activeTab === 'players'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            All Players ({totalRemainingCount} Left)
          </button>

          {!isSpectator && (
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                activeTab === 'analytics'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Captain Strategy &amp; Purse Analytics
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              Players Picked
            </div>
            <div className="text-2xl font-extrabold text-white mt-1">
              {totalSoldCount} <span className="text-sm font-normal text-slate-500">/ 30</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              Remaining Pool
            </div>
            <div className="text-2xl font-extrabold text-white mt-1">
              {totalRemainingCount}{' '}
              <span className="text-sm font-normal text-slate-500">players</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-sky-400" />
              Total Purse Left
            </div>
            <div className="text-2xl font-extrabold text-white mt-1">
              {teams.reduce((sum, t) => sum + t.purse, 0).toLocaleString()}{' '}
              <span className="text-sm font-normal text-slate-500">pts</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Active Group Base
            </div>
            <div className="text-2xl font-extrabold text-amber-400 mt-1">
              {activePlayer
                ? `Group ${activePlayer.group} (${GROUP_BASE_PRICES[activePlayer.group]} pts)`
                : 'Completed'}
            </div>
          </div>
        </div>

        {activeTab === 'live' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {activePlayer ? (
                <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 rounded-3xl p-6 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-bold uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      On The Block Now
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                      Group {activePlayer.group} • Base Price{' '}
                      {GROUP_BASE_PRICES[activePlayer.group]} pts
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div>
                      <h2 className="text-3xl font-black text-white tracking-tight">
                        {activePlayer.name}
                      </h2>
                      <p className="text-amber-400 font-semibold text-sm mt-1">
                        {activePlayer.role} • {activePlayer.specialty}
                      </p>

                      <div className="mt-4 space-y-2.5">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Batting</span>
                            <span className="font-bold text-white">{activePlayer.bat}/100</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-amber-500 rounded-full"
                              style={{ width: `${activePlayer.bat}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Bowling</span>
                            <span className="font-bold text-white">{activePlayer.bowl}/100</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-sky-500 rounded-full"
                              style={{ width: `${activePlayer.bowl}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Fitness</span>
                            <span className="font-bold text-white">{activePlayer.fit}/100</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${activePlayer.fit}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 text-center">
                      <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                        {bidStarted ? 'Current Highest Bid' : 'Opening Base Price'}
                      </div>
                      <div className="text-4xl font-black text-amber-400 mt-1">
                        {currentBid} <span className="text-base font-bold text-slate-400">pts</span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-800">
                        <div className="text-xs text-slate-400">Leading Captain</div>
                        {highestBidderTeam ? (
                          <div className="mt-1">
                            <div className="font-bold text-emerald-300 text-base">
                              {highestBidderTeam.name}
                            </div>
                            <div className="text-xs text-slate-400">
                              Captain: {highestBidderTeam.captain}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1 text-sm font-semibold text-slate-500">
                            Awaiting opening bid (+50 increments)
                          </div>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="mt-4">
                          <button
                            onClick={sellActivePlayer}
                            disabled={!highestBidderId}
                            className={`w-full py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                              highestBidderId
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {highestBidderId
                              ? `SOLD to ${highestBidderTeam?.name} (${currentBid} pts)`
                              : 'Place a Bid First to Sell'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {isAdmin
                          ? `Admin Bid Controls (Next Bid: ${
                              bidStarted ? currentBid + 50 : GROUP_BASE_PRICES[activePlayer.group]
                            } pts)`
                          : `Captain Eligibility & Purse Status for Group ${activePlayer.group}`}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {teams.map((team) => {
                        const alreadyPickedInGroup = hasPickedFromGroup(
                          team.id,
                          activePlayer.group
                        );
                        const nextBidAmount = bidStarted
                          ? currentBid + 50
                          : GROUP_BASE_PRICES[activePlayer.group];
                        const insufficientPurse = team.purse < nextBidAmount;
                        const isLeading = highestBidderId === team.id;
                        const canBid =
                          isAdmin && !alreadyPickedInGroup && !insufficientPurse && !isLeading;

                        return (
                          <div
                            key={team.id}
                            className={`p-3.5 rounded-2xl border transition ${
                              alreadyPickedInGroup
                                ? 'bg-slate-950/50 border-slate-800/60 opacity-60'
                                : isLeading
                                ? 'bg-emerald-500/10 border-emerald-500/50'
                                : 'bg-slate-950 border-slate-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-bold text-sm text-white">{team.name}</div>
                                <div className="text-xs text-slate-400">{team.captain}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs font-extrabold text-amber-400">
                                  {team.purse} pts
                                </div>
                                <div className="text-[10px] text-slate-500">Purse left</div>
                              </div>
                            </div>

                            <div className="mt-3">
                              {alreadyPickedInGroup ? (
                                <div className="w-full py-1.5 px-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-400 flex items-center justify-center gap-1">
                                  <Lock className="w-3 h-3 text-amber-400" />
                                  Group {activePlayer.group} Quota Filled
                                </div>
                              ) : insufficientPurse ? (
                                <div className="w-full py-1.5 px-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] font-semibold text-rose-300 text-center">
                                  Insufficient Purse ({team.purse} pts)
                                </div>
                              ) : isAdmin ? (
                                <button
                                  onClick={() => placeBidForTeam(team.id)}
                                  disabled={!canBid}
                                  className={`w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                                    isLeading
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                  }`}
                                >
                                  {isLeading ? (
                                    'Highest Bidder'
                                  ) : (
                                    <>
                                      <Plus className="w-3.5 h-3.5" />
                                      Bid {nextBidAmount} pts
                                    </>
                                  )}
                                </button>
                              ) : (
                                <div className="w-full py-1.5 px-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-300 text-center">
                                  {isLeading ? 'Currently Leading Bid' : 'Eligible to Bid'}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-8 text-center">
                  <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <h2 className="text-2xl font-extrabold text-white">
                    All 30 Players Have Been Drafted!
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Check the Captain Squads tab to review all 5 full-strength teams.
                  </p>
                </div>
              )}

              {isAdmin && (
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-bold text-sm text-white">
                        Admin Group Controls &amp; Auto-Allotment
                      </h3>
                      <p className="text-xs text-slate-400">
                        Undo accidental actions, auto-allot remaining group players, or reset the
                        auction.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={undoLastAction}
                        disabled={pastStates.length === 0}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                          pastStates.length > 0
                            ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40 text-amber-300 cursor-pointer'
                            : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        Undo ({pastStates.length})
                      </button>

                      <button
                        onClick={resetEntireAuction}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Auction
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {['A', 'B', 'C', 'D', 'E', 'F'].map((grp) => {
                      const rem = players.filter(
                        (p) => p.group === grp && p.status === 'available'
                      ).length;
                      return (
                        <div
                          key={grp}
                          className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-sm text-white">Group {grp}</span>
                              <span className="text-[11px] font-mono text-amber-400">
                                {GROUP_BASE_PRICES[grp]}p
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {rem} of 5 left
                            </div>
                          </div>

                          <button
                            onClick={() => autoAllotGroupRemaining(grp)}
                            disabled={rem === 0}
                            className={`mt-3 w-full py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                              rem > 0
                                ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 cursor-pointer'
                                : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            <Shuffle className="w-3 h-3" />
                            {rem > 0 ? 'Auto-Allot' : 'Done'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Live Picked Players by Captain
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {teams.map((team) => {
                    const teamPlayers = players.filter(
                      (p) => p.status === 'sold' && p.soldTo === team.id
                    );
                    return (
                      <div
                        key={team.id}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between"
                      >
                        <div>
                          <div className="font-bold text-xs text-white truncate">{team.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{team.captain}</div>
                          <div className="mt-2 text-xs font-extrabold text-amber-400">
                            {team.purse} pts left
                          </div>
                          <div className="mt-2 space-y-1">
                            {teamPlayers.length === 0 ? (
                              <div className="text-[11px] text-slate-600 italic">
                                No picks yet
                              </div>
                            ) : (
                              teamPlayers.map((tp) => (
                                <div
                                  key={tp.id}
                                  className="text-[11px] px-2 py-1 rounded bg-slate-900 border border-slate-800 flex items-center justify-between gap-1"
                                >
                                  <span className="text-slate-200 truncate">
                                    [{tp.group}] {tp.name}
                                  </span>
                                  <span className="text-amber-400 font-mono shrink-0">
                                    {tp.soldPrice}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                          Squad: {teamPlayers.length} / 6 picked
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Live Auction Ticker
                </h3>
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs"
                    >
                      <div className="text-[10px] font-mono text-slate-500">{log.time}</div>
                      <div className="text-slate-200 mt-0.5 leading-relaxed">{log.text}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-sm text-white">
                    {isAdmin ? 'Select Next Player for Block' : 'Upcoming Players'}
                  </h3>
                  <span className="text-[11px] text-slate-400">{totalRemainingCount} left</span>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {players
                    .filter((p) => p.status === 'available')
                    .map((p) => {
                      const isCurrent = p.id === activePlayerId;
                      return (
                        <div
                          key={p.id}
                          onClick={() => isAdmin && selectPlayerForBlock(p)}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition ${
                            isCurrent
                              ? 'bg-amber-500/15 border-amber-500/50'
                              : isAdmin
                              ? 'bg-slate-950 border-slate-800 hover:border-slate-600 cursor-pointer'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 font-bold text-[10px]">
                                Grp {p.group}
                              </span>
                              <span className="font-bold text-xs text-white">{p.name}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {p.role} • Bat {p.bat} | Bowl {p.bowl} | Fit {p.fit}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-xs font-bold text-amber-400">
                              {GROUP_BASE_PRICES[p.group]}p
                            </div>
                            {isCurrent && (
                              <span className="text-[10px] font-bold text-red-400 uppercase">
                                Live
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team) => {
              const squad = players.filter((p) => p.status === 'sold' && p.soldTo === team.id);
              const spent = 2500 - team.purse;

              return (
                <div
                  key={team.id}
                  className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className={`p-5 bg-gradient-to-r ${team.color} text-slate-950`}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-lg">{team.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-950/20 text-slate-950 font-extrabold text-xs">
                        {squad.length} / 6 Players
                      </span>
                    </div>
                    <p className="text-xs font-bold opacity-90 mt-0.5">
                      Captain: {team.captain}
                    </p>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <div>
                        <div className="text-[11px] text-slate-400">Remaining Purse</div>
                        <div className="text-lg font-black text-emerald-400">{team.purse} pts</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Total Spent</div>
                        <div className="text-lg font-black text-amber-400">{spent} pts</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {['A', 'B', 'C', 'D', 'E', 'F'].map((grp) => {
                        const picked = squad.find((p) => p.group === grp);
                        return (
                          <div
                            key={grp}
                            className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                              picked
                                ? 'bg-slate-950 border-slate-800'
                                : 'bg-slate-950/40 border-dashed border-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-slate-800 text-amber-400 font-extrabold flex items-center justify-center text-[11px]">
                                {grp}
                              </span>
                              {picked ? (
                                <div>
                                  <div className="font-bold text-white">{picked.name}</div>
                                  <div className="text-[10px] text-slate-400">{picked.role}</div>
                                </div>
                              ) : (
                                <span className="text-slate-500 italic">
                                  Open Slot (Base {GROUP_BASE_PRICES[grp]} pts)
                                </span>
                              )}
                            </div>

                            {picked && (
                              <span className="font-mono font-bold text-amber-400">
                                {picked.soldPrice}p
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'players' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search player name, role, or specialty..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {['ALL', 'A', 'B', 'C', 'D', 'E', 'F'].map((grp) => (
                  <button
                    key={grp}
                    onClick={() => setGroupFilter(grp)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      groupFilter === grp
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {grp === 'ALL' ? 'All Groups' : `Group ${grp}`}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {['ALL', 'LIVE', 'AVAILABLE', 'SOLD'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPlayers.map((player) => {
                const ownerTeam = teams.find((t) => t.id === player.soldTo);
                const isLive = player.id === activePlayerId && player.status === 'available';

                return (
                  <div
                    key={player.id}
                    className={`p-4 rounded-2xl border transition ${
                      isLive
                        ? 'bg-amber-500/10 border-amber-500/50'
                        : player.status === 'sold'
                        ? 'bg-slate-900/60 border-slate-800'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-extrabold text-[11px]">
                            Group {player.group}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Base {GROUP_BASE_PRICES[player.group]} pts
                          </span>
                        </div>
                        <h4 className="font-extrabold text-base text-white mt-1.5">
                          {player.name}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {player.role} • {player.specialty}
                        </p>
                      </div>

                      <div>
                        {isLive ? (
                          <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-extrabold uppercase">
                            Live Now
                          </span>
                        ) : player.status === 'sold' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold uppercase">
                            Sold
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold uppercase">
                            Upcoming
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center text-xs">
                      <div className="bg-slate-950 rounded-lg py-1.5">
                        <div className="text-[10px] text-slate-500">BAT</div>
                        <div className="font-bold text-white">{player.bat}</div>
                      </div>
                      <div className="bg-slate-950 rounded-lg py-1.5">
                        <div className="text-[10px] text-slate-500">BOWL</div>
                        <div className="font-bold text-white">{player.bowl}</div>
                      </div>
                      <div className="bg-slate-950 rounded-lg py-1.5">
                        <div className="text-[10px] text-slate-500">FIT</div>
                        <div className="font-bold text-white">{player.fit}</div>
                      </div>
                    </div>

                    {player.status === 'sold' && ownerTeam ? (
                      <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
                        <span className="text-emerald-300 font-semibold">
                          Picked by {ownerTeam.name}
                        </span>
                        <span className="font-mono font-extrabold text-amber-400">
                          {player.soldPrice} pts
                        </span>
                      </div>
                    ) : (
                      isAdmin &&
                      !isLive && (
                        <button
                          onClick={() => {
                            selectPlayerForBlock(player);
                            setActiveTab('live');
                          }}
                          className="mt-3 w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold cursor-pointer"
                        >
                          Put on Auction Block
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && !isSpectator && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h2 className="text-lg font-extrabold text-white">
                Captain Bidding Power &amp; Safe Max-Bid Calculator
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Calculates each captain&apos;s remaining purse, mandatory reserve needed for
                unfilled groups, and maximum safe bid for the current active group.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[11px]">
                      <th className="py-3 px-3">Team &amp; Captain</th>
                      <th className="py-3 px-3">Purse Left</th>
                      <th className="py-3 px-3">Players Picked</th>
                      <th className="py-3 px-3">Open Groups</th>
                      <th className="py-3 px-3">Min Reserve Needed</th>
                      <th className="py-3 px-3">Max Safe Bid (Current)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {teams.map((team) => {
                      const openGroups = ['A', 'B', 'C', 'D', 'E', 'F'].filter(
                        (g) => !hasPickedFromGroup(team.id, g)
                      );
                      const reserve = getMinReserveNeeded(
                        team.id,
                        activePlayer ? activePlayer.group : null
                      );
                      const safeBid = getMaxSafeBid(team);

                      return (
                        <tr key={team.id} className="hover:bg-slate-950/60">
                          <td className="py-3.5 px-3">
                            <div className="font-bold text-white">{team.name}</div>
                            <div className="text-slate-400">{team.captain}</div>
                          </td>
                          <td className="py-3.5 px-3 font-mono font-extrabold text-emerald-400">
                            {team.purse} pts
                          </td>
                          <td className="py-3.5 px-3 text-white font-semibold">
                            {6 - openGroups.length} / 6
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex gap-1 flex-wrap">
                              {openGroups.length > 0 ? (
                                openGroups.map((g) => (
                                  <span
                                    key={g}
                                    className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold"
                                  >
                                    {g}
                                  </span>
                                ))
                              ) : (
                                <span className="text-emerald-400 font-bold">Full Squad</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-slate-300">{reserve} pts</td>
                          <td className="py-3.5 px-3 font-mono font-extrabold text-amber-400">
                            {activePlayer && !hasPickedFromGroup(team.id, activePlayer.group)
                              ? `${safeBid} pts`
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}