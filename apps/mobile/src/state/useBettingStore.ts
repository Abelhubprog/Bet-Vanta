import { create } from 'zustand';

// Types for betting state
interface BettingState {
	selectedPicks: string[];
	betAmount: number;
	setSelectedPicks: (picks: string[]) => void;
	setBetAmount: (amount: number) => void;
	reset: () => void;
}

/**
 * Zustand store for managing betting state in the app.
 */
export const useBettingStore = create<BettingState>((set) => ({
	selectedPicks: [],
	betAmount: 0,
	setSelectedPicks: (picks) => set({ selectedPicks: picks }),
	setBetAmount: (amount) => set({ betAmount: amount }),
	reset: () => set({ selectedPicks: [], betAmount: 0 }),
}));
