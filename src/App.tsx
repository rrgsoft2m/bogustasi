/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {AnalysisResultView} from './components/AnalysisResultView';
import {AppShell} from './components/AppShell';
import {GraftingView} from './components/GraftingView';
import {HomeView} from './components/HomeView';
import {OnboardingFlow} from './components/OnboardingFlow';
import {OrchardView} from './components/OrchardView';
import {ProfileView} from './components/ProfileView';
import {PruningAdviceView} from './components/PruningAdviceView';
import {RemindersView} from './components/RemindersView';
import {ScannerView} from './components/ScannerView';
import {VerifyResultView} from './components/VerifyResultView';
import {
  DEFAULT_ANALYSIS,
  INITIAL_PROFILE,
  INITIAL_REMINDERS,
  INITIAL_TREES,
  STORAGE_KEYS,
  formatFutureDateLabel,
  formatUzDate,
  loadFromStorage,
  saveToStorage,
} from './data';
import type {
  GraftingRecord,
  OnboardingStep,
  OrchardTree,
  ReminderCategory,
  ReminderItem,
  ScreenId,
  TreeAnalysis,
  UserProfile,
} from './types';

export default function App() {
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>(() =>
    loadFromStorage<OnboardingStep>(STORAGE_KEYS.onboarding, 'splash'),
  );
  const [screen, setScreen] = useState<ScreenId>('home');
  const [trees, setTrees] = useState<OrchardTree[]>(() =>
    loadFromStorage<OrchardTree[]>(STORAGE_KEYS.trees, INITIAL_TREES),
  );
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadFromStorage<ReminderItem[]>(STORAGE_KEYS.reminders, INITIAL_REMINDERS),
  );
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = loadFromStorage<UserProfile>(STORAGE_KEYS.profile, INITIAL_PROFILE);
    if (saved.name === 'Asilbek Akbarov' || saved.name === 'Akbarov Aslibek' || saved.name === 'Akbarov Asilbek') {
      return {...saved, name: 'AgroLife'};
    }
    return saved;
  });
  const [currentAnalysis, setCurrentAnalysis] = useState<TreeAnalysis>(() =>
    loadFromStorage<TreeAnalysis>(STORAGE_KEYS.lastAnalysis, DEFAULT_ANALYSIS),
  );
  const [grafts, setGrafts] = useState<GraftingRecord[]>(() =>
    loadFromStorage<GraftingRecord[]>(STORAGE_KEYS.grafts, []),
  );
  const [selectedTree, setSelectedTree] = useState<OrchardTree | null>(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.onboarding, onboardingStep);
  }, [onboardingStep]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.trees, trees);
  }, [trees]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.reminders, reminders);
  }, [reminders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.lastAnalysis, currentAnalysis);
  }, [currentAnalysis]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.grafts, grafts);
  }, [grafts]);

  const navigate = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  if (onboardingStep !== 'done') {
    return (
      <OnboardingFlow
        step={onboardingStep}
        onChangeStep={setOnboardingStep}
        onComplete={() => {
          setOnboardingStep('done');
          setScreen('home');
        }}
      />
    );
  }

  const handleSaveAnalysisToOrchard = (analysis: TreeAnalysis) => {
    const ageNum = parseInt(analysis.estimatedAge.replace(/\D/g, ''), 10) || 4;
    const newTree: OrchardTree = {
      id: `tree-ai-${Date.now()}`,
      name: analysis.species.replace(/\s*daraxti$/i, ''),
      variety: analysis.species,
      ageYears: ageNum,
      lastCheckedDate: analysis.analyzedAt || formatUzDate(),
      healthStatus:
        analysis.healthLabel === 'Yaxshi'
          ? 'Sog‘lom'
          : analysis.healthLabel === 'Parvarish zarur'
            ? 'Parvarish zarur'
            : 'E’tibor kerak',
      imageUrl: analysis.imageUrl,
      notes: analysis.summary || analysis.primaryWarningText,
      history: [`${analysis.analyzedAt || formatUzDate()} — AI tahlil natijasida saqlandi`],
    };
    setTrees((prev) => [newTree, ...prev]);
  };

  const handleConfirmGraft = (varietyName: string, methodTitle: string) => {
    const checkDate = formatFutureDateLabel(14);
    const record: GraftingRecord = {
      id: `graft-${Date.now()}`,
      varietyName,
      methodTitle,
      createdAt: formatUzDate(),
      checkDate,
    };
    setGrafts((prev) => [record, ...prev]);
    setReminders((prev) => [
      {
        id: `rem-graft-${Date.now()}`,
        title: `Payvand nazorati: ${varietyName}`,
        dateLabel: `${checkDate} (14 kun)`,
        description: `${methodTitle} qilingan joyni ochib ko‘ring, namlik va bog‘lamni tekshiring.`,
        category: 'grafting',
        completed: false,
        createdAt: formatUzDate(),
      },
      ...prev,
    ]);
    navigate('grafting-success');
  };

  const handleAddReminder = (
    title: string,
    dateLabel: string,
    description: string,
    category: ReminderCategory,
  ) => {
    setReminders((prev) => [
      {
        id: `rem-${Date.now()}`,
        title,
        dateLabel,
        description,
        category,
        completed: false,
        createdAt: formatUzDate(),
      },
      ...prev,
    ]);
  };

  const pendingRemindersCount = reminders.filter((r) => !r.completed).length;

  return (
    <AppShell
      activeScreen={screen}
      onNavigate={navigate}
      profile={profile}
      treeCount={trees.length}
      pendingReminders={pendingRemindersCount}
    >
      {screen === 'home' && (
        <HomeView
          profile={profile}
          trees={trees}
          reminders={reminders}
          onNavigate={navigate}
          onSelectTree={(tree) => {
            setSelectedTree(tree);
            navigate('orchard');
          }}
        />
      )}

      {screen === 'scanner' && (
        <ScannerView
          onClose={() => navigate('home')}
          onAnalysisReady={(analysis) => {
            setCurrentAnalysis(analysis);
            navigate('analysis');
          }}
        />
      )}

      {screen === 'analysis' && (
        <AnalysisResultView
          analysis={currentAnalysis}
          onBack={() => navigate('scanner')}
          onContinueToPruning={() => navigate('pruning')}
          onSaveToOrchard={handleSaveAnalysisToOrchard}
        />
      )}

      {screen === 'pruning' && (
        <PruningAdviceView
          analysis={currentAnalysis}
          onBack={() => navigate('analysis')}
          onVerify={() => navigate('verify')}
          onDone={() => navigate('home')}
        />
      )}

      {screen === 'verify' && (
        <VerifyResultView
          analysis={currentAnalysis}
          onBack={() => navigate('pruning')}
          onScanAgain={() => navigate('scanner')}
        />
      )}

      {(screen === 'grafting' || screen === 'grafting-success') && (
        <GraftingView
          mode={screen === 'grafting-success' ? 'success' : 'form'}
          onBack={() => navigate('home')}
          onConfirmGraft={handleConfirmGraft}
          onSuccessDone={() => navigate('reminders')}
        />
      )}

      {screen === 'orchard' && (
        <OrchardView
          trees={trees}
          selectedTree={selectedTree}
          onSelectTree={setSelectedTree}
          onAddTree={(tree) => setTrees((prev) => [tree, ...prev])}
          onDeleteTree={(id) => setTrees((prev) => prev.filter((t) => t.id !== id))}
          onBack={() => navigate('home')}
          onScanTree={() => navigate('scanner')}
        />
      )}

      {screen === 'reminders' && (
        <RemindersView
          reminders={reminders}
          onToggleReminder={(id) =>
            setReminders((prev) =>
              prev.map((r) => (r.id === id ? {...r, completed: !r.completed} : r)),
            )
          }
          onAddReminder={handleAddReminder}
          onDeleteReminder={(id) =>
            setReminders((prev) => prev.filter((r) => r.id !== id))
          }
          onBack={() => navigate('home')}
        />
      )}

      {screen === 'profile' && (
        <ProfileView
          profile={profile}
          treeCount={trees.length}
          onUpdateProfile={(patch) => setProfile((prev) => ({...prev, ...patch}))}
          onNavigate={navigate}
          onSignOut={() => {
            setOnboardingStep('splash');
            setScreen('home');
          }}
        />
      )}
    </AppShell>
  );
}
