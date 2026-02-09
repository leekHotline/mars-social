import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { normalizeAnswerMode } from '@/src/domain/answer-mode';
import { useMarsStore } from '@/src/store/useMarsStore';

function ActionButton(props: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'danger' | 'primary';
}) {
  const { label, onPress, disabled = false, variant = 'primary' } = props;
  const buttonStyle = variant === 'danger' ? styles.dangerButton : styles.primaryButton;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        buttonStyle,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressedButton,
      ]}>
      <Text style={styles.actionButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const candidates = useMarsStore((state) => state.candidates);
  const discoverIndex = useMarsStore((state) => state.discoverIndex);
  const answerMode = useMarsStore((state) => state.answerMode);
  const swipesSinceLastCard = useMarsStore((state) => state.swipesSinceLastCard);
  const pendingQuestionId = useMarsStore((state) => state.pendingQuestionId);
  const questions = useMarsStore((state) => state.questions);
  const setAnswerMode = useMarsStore((state) => state.setAnswerMode);
  const swipeCurrent = useMarsStore((state) => state.swipeCurrent);
  const answerPendingQuestion = useMarsStore((state) => state.answerPendingQuestion);

  const candidate = candidates.length > 0 ? candidates[discoverIndex % candidates.length] : null;
  const pendingQuestion = useMemo(
    () => questions.find((question) => question.id === pendingQuestionId) ?? null,
    [pendingQuestionId, questions]
  );
  const remainingSwipes = answerMode === 0 ? 0 : Math.max(answerMode - swipesSinceLastCard, 0);

  const [modeInput, setModeInput] = useState(String(answerMode));
  const [customThought, setCustomThought] = useState('');

  useEffect(() => {
    setModeInput(String(answerMode));
  }, [answerMode]);

  if (!candidate) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>暂无候选人</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>边划边答</Text>
        <Text style={styles.heroDescription}>
          先滑动筛人，再通过三观卡牌持续优化匹配度。答题越多，推荐越准。
        </Text>
      </View>

      <View style={styles.modeCard}>
        <Text style={styles.modeTitle}>答题模式</Text>
        <Text style={styles.modeHint}>默认 15，可自定义 0-99（0 表示每轮都触发）</Text>
        <View style={styles.modeRow}>
          <TextInput
            value={modeInput}
            onChangeText={setModeInput}
            keyboardType="numeric"
            style={styles.modeInput}
            placeholder="15"
            placeholderTextColor="#8b95a5"
          />
          <ActionButton
            label="应用模式"
            onPress={() => {
              const parsed = Number.parseInt(modeInput, 10);
              const normalized = normalizeAnswerMode(Number.isNaN(parsed) ? answerMode : parsed);
              setAnswerMode(normalized);
              setModeInput(String(normalized));
            }}
          />
        </View>
        <Text style={styles.modeStatus}>
          当前模式：每滑动 {answerMode} 人触发一次卡牌，距离下次触发还有 {remainingSwipes} 次
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <Text style={styles.profileName}>{candidate.name}</Text>
          <Text style={styles.profileMeta}>
            {candidate.age} 岁 · {candidate.city}
          </Text>
        </View>
        <Text style={styles.profileBio}>{candidate.bio}</Text>
        <View style={styles.tagWrap}>
          {candidate.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actionRow}>
        <ActionButton
          label="左滑略过"
          onPress={() => swipeCurrent(false)}
          disabled={Boolean(pendingQuestion)}
          variant="danger"
        />
        <ActionButton
          label="右滑喜欢"
          onPress={() => swipeCurrent(true)}
          disabled={Boolean(pendingQuestion)}
        />
      </View>

      {pendingQuestion ? (
        <View style={styles.questionCard}>
          <Text style={styles.questionTitle}>三观卡牌（必答）</Text>
          <Text style={styles.questionPrompt}>{pendingQuestion.prompt}</Text>
          {pendingQuestion.options.map((option) => (
            <Pressable
              key={option.id}
              onPress={() => {
                answerPendingQuestion(option.id, customThought);
                setCustomThought('');
              }}
              style={({ pressed }) => [styles.optionButton, pressed && styles.pressedButton]}>
              <Text style={styles.optionText}>{option.label}</Text>
            </Pressable>
          ))}
          <TextInput
            value={customThought}
            onChangeText={setCustomThought}
            placeholder="其它想法（可选）"
            placeholderTextColor="#8b95a5"
            style={styles.customInput}
          />
          <Text style={styles.questionHint}>必须先选择一个观点后才能继续滑动</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    backgroundColor: '#f2f5f9',
    gap: 14,
    paddingBottom: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f5f9',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  heroCard: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#152238',
  },
  heroTitle: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroDescription: {
    color: '#c3d0e1',
    lineHeight: 20,
  },
  modeCard: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
    gap: 8,
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  modeHint: {
    color: '#516074',
    fontSize: 12,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  modeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ced7e2',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#1f2937',
    backgroundColor: '#f9fbfd',
  },
  modeStatus: {
    fontSize: 12,
    color: '#5d6a7a',
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbe2ec',
    gap: 10,
  },
  profileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  profileMeta: {
    color: '#475569',
    fontWeight: '600',
  },
  profileBio: {
    color: '#334155',
    lineHeight: 20,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#eef3f8',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tagText: {
    color: '#244f7a',
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryButton: {
    backgroundColor: '#de5f33',
  },
  dangerButton: {
    backgroundColor: '#3b465b',
  },
  actionButtonText: {
    color: '#f8fafc',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.45,
  },
  pressedButton: {
    opacity: 0.8,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ffcfbb',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  questionTitle: {
    color: '#c2410c',
    fontWeight: '800',
    fontSize: 14,
  },
  questionPrompt: {
    color: '#1f2937',
    fontWeight: '700',
    lineHeight: 21,
  },
  optionButton: {
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff5ef',
    borderWidth: 1,
    borderColor: '#ffd8c6',
  },
  optionText: {
    color: '#7c2d12',
    fontWeight: '600',
  },
  customInput: {
    borderWidth: 1,
    borderColor: '#f3c5b0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#7c2d12',
    backgroundColor: '#fffaf7',
  },
  questionHint: {
    color: '#9a3412',
    fontSize: 12,
  },
});
