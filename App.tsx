import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Player,
  Round,
  Settings,
  applyResult,
  createRound,
  enabledCategories,
  pruneUsed,
  sanitizePlayers,
  sanitizeSettings,
} from './src/game';
import { PlayScreen } from './src/screens/PlayScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { RevealScreen } from './src/screens/RevealScreen';
import { LastResult, ScoresScreen } from './src/screens/ScoresScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { loadJSON, saveJSON } from './src/storage';

type ScreenName = 'setup' | 'reveal' | 'play' | 'result' | 'scores';

const KEYS = { players: 'players', settings: 'settings', used: 'usedWords' };

function loadUsed(): string[] {
  const raw = loadJSON<unknown>(KEYS.used);
  return Array.isArray(raw) ? pruneUsed(raw.filter((x): x is string => typeof x === 'string')) : [];
}

export default function App() {
  const [players, setPlayers] = useState<Player[]>(() => sanitizePlayers(loadJSON(KEYS.players)));
  const [settings, setSettings] = useState<Settings>(() => sanitizeSettings(loadJSON(KEYS.settings)));
  const [used, setUsed] = useState<string[]>(loadUsed);
  const [screen, setScreen] = useState<ScreenName>('setup');
  const [round, setRound] = useState<Round | null>(null);
  const [roundNo, setRoundNo] = useState(0);
  const [lastResult, setLastResult] = useState<LastResult>(null);

  useEffect(() => saveJSON(KEYS.players, players), [players]);
  useEffect(() => saveJSON(KEYS.settings, settings), [settings]);
  useEffect(() => saveJSON(KEYS.used, used), [used]);

  const canStart = enabledCategories(settings).length > 0;

  const startRound = () => {
    if (!canStart) {
      return;
    }
    const next = createRound(players, settings, used);
    setRound(next.round);
    setUsed(next.used);
    setRoundNo(n => n + 1);
    setLastResult(null);
    setScreen('reveal');
  };

  const goSetup = useCallback(() => {
    setRound(null);
    setLastResult(null);
    setScreen('setup');
  }, []);

  const finishRound = (spiesWon: boolean) => {
    if (!round) {
      return;
    }
    setPlayers(applyResult(players, round, spiesWon));
    setLastResult({ spiesWon, scorerIds: spiesWon ? round.spyIds : [] });
    setRound(null);
    setScreen('scores');
  };

  let content: React.ReactNode;
  if (screen === 'reveal' && round) {
    content = (
      <RevealScreen
        key={roundNo}
        players={players}
        round={round}
        settings={settings}
        onBegin={() => setScreen('play')}
        onCancel={goSetup}
      />
    );
  } else if (screen === 'play' && round) {
    content = (
      <PlayScreen
        key={roundNo}
        players={players}
        round={round}
        settings={settings}
        onEnd={() => setScreen('result')}
        onCancel={goSetup}
      />
    );
  } else if (screen === 'result' && round) {
    content = <ResultScreen players={players} round={round} onResult={finishRound} />;
  } else if (screen === 'scores') {
    content = (
      <ScoresScreen
        players={players}
        lastResult={lastResult}
        canStart={canStart}
        onNewRound={startRound}
        onSetup={goSetup}
        onReset={() => {
          setPlayers(players.map(p => ({ ...p, score: 0 })));
          setLastResult(null);
        }}
      />
    );
  } else {
    content = (
      <SetupScreen
        players={players}
        settings={settings}
        onChangePlayers={setPlayers}
        onChangeSettings={setSettings}
        onStart={startRound}
        onShowScores={() => setScreen('scores')}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      {content}
    </SafeAreaProvider>
  );
}
