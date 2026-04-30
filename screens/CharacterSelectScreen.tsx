import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CHARACTERS } from '../constants';
import { saveUser } from '../storage';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CharacterSelect'>;
};

export default function CharacterSelectScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  async function handleBegin() {
    if (!selected) return;
    await saveUser({
      characterId: selected,
      steps: 0,
      categoryScores: { work: 0, physical: 0, productivity: 0 },
      totalDays: 0,
    });
    navigation.replace('Home');
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Choose Your Character</Text>
      <Text style={styles.subtitle}>Your journey upward begins here</Text>

      <View style={styles.grid}>
        {CHARACTERS.map(char => {
          const isSelected = selected === char.id;
          return (
            <TouchableOpacity
              key={char.id}
              style={[styles.card, { borderColor: isSelected ? char.color : '#2A2A3E' }]}
              onPress={() => setSelected(char.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.avatar, { backgroundColor: char.color + '22' }]}>
                <Text style={styles.emoji}>{char.emoji}</Text>
              </View>
              <Text style={[styles.charName, isSelected && { color: char.color }]}>{char.name}</Text>
              <Text style={styles.charDesc}>{char.description}</Text>
              {isSelected && (
                <View style={[styles.checkBadge, { backgroundColor: char.color }]}>
                  <Text style={styles.checkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.beginButton, !selected && styles.disabledButton]}
        onPress={handleBegin}
        disabled={!selected}
      >
        <Text style={styles.beginText}>Begin Your Journey →</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A', alignItems: 'center', paddingTop: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#888AAA', marginBottom: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, paddingHorizontal: 20 },
  card: {
    width: '44%',
    backgroundColor: '#1A1A2E',
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    alignItems: 'center',
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emoji: { fontSize: 34 },
  charName: { fontSize: 17, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  charDesc: { fontSize: 11, color: '#888AAA', textAlign: 'center' },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  beginButton: {
    marginTop: 40,
    backgroundColor: '#7B61FF',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
  },
  disabledButton: { backgroundColor: '#2A2A3E' },
  beginText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
