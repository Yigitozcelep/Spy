import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { loadJSON, saveJSON } from './src/storage';

export default function App() {
  const n = (loadJSON<number>('boot') ?? 0) + 1;
  saveJSON('boot', n);
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1, backgroundColor: '#0E1116' }}>
        <View style={{ padding: 24 }}>
          <Text style={{ color: '#fff', fontSize: 40 }}>SPY</Text>
          <Text style={{ color: '#fff' }}>{n}</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
