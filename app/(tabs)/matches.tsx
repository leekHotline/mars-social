import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useMarsStore } from '@/src/store/useMarsStore';

export default function MatchesScreen() {
  const candidates = useMarsStore((state) => state.candidates);
  const matches = useMarsStore((state) => state.matches);
  const setSelectedChatUser = useMarsStore((state) => state.setSelectedChatUser);

  const candidateMap = useMemo(
    () =>
      candidates.reduce<Record<string, (typeof candidates)[number]>>((accumulator, candidate) => {
        accumulator[candidate.id] = candidate;
        return accumulator;
      }, {}),
    [candidates]
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>匹配结果</Text>
        <Text style={styles.headerDesc}>
          匹配度基于基础信息 + 三观卡牌动态计算，答题越多，权重越偏向价值观。
        </Text>
      </View>

      {matches.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>还没有匹配对象</Text>
          <Text style={styles.emptyDesc}>先回到发现页右滑喜欢对象，再通过卡牌答题提升准确度。</Text>
        </View>
      ) : (
        matches.map((match) => {
          const candidate = candidateMap[match.userId];
          if (!candidate) {
            return null;
          }

          return (
            <View key={match.userId} style={styles.matchCard}>
              <View style={styles.matchTop}>
                <Text style={styles.nameText}>{candidate.name}</Text>
                <View style={match.type === 'soul' ? styles.soulBadge : styles.normalBadge}>
                  <Text style={styles.badgeText}>
                    {match.type === 'soul' ? 'Soul Match' : '普通匹配'}
                  </Text>
                </View>
              </View>
              <Text style={styles.metaText}>
                匹配度 {match.percent}% · 同题 {match.sharedQuestionCount} · 相同答案 {match.sameAnswerCount}
              </Text>
              <Text style={styles.explainText}>
                基础分 {match.baseScore} / 卡牌分 {match.cardScore}
              </Text>
              <Pressable
                onPress={() => setSelectedChatUser(candidate.id)}
                style={({ pressed }) => [styles.chatButton, pressed && styles.pressed]}>
                <Text style={styles.chatButtonText}>设为当前聊天对象</Text>
              </Pressable>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    backgroundColor: '#f4f7fb',
    gap: 12,
    paddingBottom: 32,
  },
  headerCard: {
    backgroundColor: '#1f3b5d',
    borderRadius: 16,
    padding: 14,
  },
  headerTitle: {
    color: '#f8fafc',
    fontWeight: '800',
    fontSize: 20,
    marginBottom: 8,
  },
  headerDesc: {
    color: '#d2dced',
    lineHeight: 20,
  },
  emptyCard: {
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
    padding: 16,
    gap: 8,
  },
  emptyTitle: {
    fontWeight: '700',
    color: '#111827',
    fontSize: 16,
  },
  emptyDesc: {
    color: '#4b5563',
    lineHeight: 20,
  },
  matchCard: {
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
    padding: 14,
    gap: 8,
  },
  matchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  nameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  soulBadge: {
    backgroundColor: '#f97316',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  normalBadge: {
    backgroundColor: '#64748b',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
  },
  metaText: {
    color: '#1e293b',
    fontWeight: '600',
  },
  explainText: {
    color: '#475569',
    fontSize: 12,
  },
  chatButton: {
    marginTop: 4,
    backgroundColor: '#de5f33',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chatButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
