import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MAX_HP } from '@/src/domain/governance';
import { useMarsStore } from '@/src/store/useMarsStore';

export default function GovernanceScreen() {
  const candidates = useMarsStore((state) => state.candidates);
  const hpByUserId = useMarsStore((state) => state.hpByUserId);
  const mutedByUserId = useMarsStore((state) => state.mutedByUserId);
  const throwBomb = useMarsStore((state) => state.throwBomb);

  const maleCandidates = candidates.filter((candidate) => candidate.gender === 'male');

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>女性治理机制</Text>
        <Text style={styles.bannerDesc}>
          女性用户可对不理想聊天对象扔炸弹。血条归零后，该用户进入临时禁言状态。
        </Text>
      </View>

      {maleCandidates.map((candidate) => {
        const hp = hpByUserId[candidate.id] ?? MAX_HP;
        const muted = Boolean(mutedByUserId[candidate.id]);
        const hpRate = Math.max(0, Math.min(100, hp));

        return (
          <View key={candidate.id} style={styles.userCard}>
            <View style={styles.userTop}>
              <Text style={styles.name}>{candidate.name}</Text>
              <Text style={muted ? styles.mutedLabel : styles.activeLabel}>
                {muted ? '已禁言' : '可交流'}
              </Text>
            </View>
            <Text style={styles.hpText}>当前血条：{hp}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${hpRate}%` as `${number}%` }]} />
            </View>
            <Pressable
              disabled={muted}
              onPress={() => throwBomb(candidate.id)}
              style={({ pressed }) => [
                styles.bombButton,
                muted && styles.disabledButton,
                pressed && !muted && styles.pressed,
              ]}>
              <Text style={styles.bombButtonText}>扔炸弹 -25</Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
    backgroundColor: '#f4f7fb',
  },
  banner: {
    borderRadius: 16,
    backgroundColor: '#1d3557',
    padding: 14,
  },
  bannerTitle: {
    color: '#f8fafc',
    fontWeight: '800',
    fontSize: 20,
    marginBottom: 8,
  },
  bannerDesc: {
    color: '#d2dced',
    lineHeight: 20,
  },
  userCard: {
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
    padding: 14,
    gap: 8,
  },
  userTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    color: '#0f172a',
    fontWeight: '800',
    fontSize: 18,
  },
  activeLabel: {
    color: '#15803d',
    fontWeight: '700',
    fontSize: 12,
  },
  mutedLabel: {
    color: '#b91c1c',
    fontWeight: '700',
    fontSize: 12,
  },
  hpText: {
    color: '#334155',
    fontWeight: '600',
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#ef4444',
  },
  bombButton: {
    marginTop: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    paddingVertical: 10,
  },
  bombButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
});
