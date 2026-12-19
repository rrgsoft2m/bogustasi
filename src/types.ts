export type ScreenId =
  | 'home'
  | 'scanner'
  | 'analysis'
  | 'pruning'
  | 'verify'
  | 'grafting'
  | 'grafting-success'
  | 'orchard'
  | 'reminders'
  | 'profile';

export type OnboardingStep = 'splash' | 'step1' | 'step2' | 'step3' | 'done';

export type BranchStatus = 'keep' | 'check' | 'prune';

export interface BranchMarker {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  status: BranchStatus;
  title: string;
  reason: string;
}

export interface TreeAnalysis {
  id: string;
  imageUrl: string;
  species: string;
  estimatedAge: string;
  healthLabel: string;
  summary: string;
  primaryWarningTitle: string;
  primaryWarningText: string;
  recommendedSeason: string;
  markers: BranchMarker[];
  pruningSteps: string[];
  analyzedAt: string;
  isAiGenerated: boolean;
}

export interface PruningVerification {
  passed: boolean;
  verdictTitle: string;
  verdictSummary: string;
  improvements: string[];
  nextCheckDays: number;
  verifiedAt: string;
  isAiGenerated: boolean;
}

export type GraftingMethodId = 'kochat' | 'kurtak' | 'yarim';

export interface GraftingVariety {
  id: string;
  name: string;
  thickness: string;
  season: string;
  compatibility: string;
  imageUrl: string;
  notes: string;
}

export interface GraftingRecord {
  id: string;
  varietyName: string;
  methodTitle: string;
  createdAt: string;
  checkDate: string;
}

export interface OrchardTree {
  id: string;
  name: string;
  variety: string;
  ageYears: number;
  lastCheckedDate: string; // e.g. 12.05.2026
  healthStatus: 'Sog‘lom' | 'E’tibor kerak' | 'Parvarish zarur';
  imageUrl: string;
  notes: string;
  history: string[];
}

export type ReminderCategory = 'pruning' | 'grafting' | 'checkup' | 'custom';

export interface ReminderItem {
  id: string;
  title: string;
  dateLabel: string;
  description: string;
  category: ReminderCategory;
  completed: boolean;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  region: string;
  membership: string;
  notificationsEnabled: boolean;
  seasonalAlerts: boolean;
  graftFollowUpAlerts: boolean;
}
