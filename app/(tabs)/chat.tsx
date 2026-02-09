import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useMarsStore } from '@/src/store/useMarsStore';

export default function ChatScreen() {
  const candidates = useMarsStore((state) => state.candidates);
  const matches = useMarsStore((state) => state.matches);
  const selectedChatUserId = useMarsStore((state) => state.selectedChatUserId);
  const chatsByUserId = useMarsStore((state) => state.chatsByUserId);
  const mutedByUserId = useMarsStore((state) => state.mutedByUserId);
  const setSelectedChatUser = useMarsStore((state) => state.setSelectedChatUser);
  const sendMessage = useMarsStore((state) => state.sendMessage);
  const simulateIncomingMessage = useMarsStore((state) => state.simulateIncomingMessage);

  const [draft, setDraft] = useState('');
  const candidateMap = useMemo(
    () =>
      candidates.reduce<Record<string, (typeof candidates)[number]>>((accumulator, candidate) => {
        accumulator[candidate.id] = candidate;
        return accumulator;
      }, {}),
    [candidates]
  );

  useEffect(() => {
    if (!selectedChatUserId && matches[0]) {
      setSelectedChatUser(matches[0].userId);
    }
  }, [matches, selectedChatUserId, setSelectedChatUser]);

  const chatUserId = selectedChatUserId ?? matches[0]?.userId ?? null;
  const chatUser = chatUserId ? candidateMap[chatUserId] : null;
  const messages = chatUserId ? chatsByUserId[chatUserId] ?? [] : [];
  const isMuted = chatUserId ? Boolean(mutedByUserId[chatUserId]) : false;

  return (
    <View style={styles.page}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>基础聊天</Text>
        <Text style={styles.topDesc}>仅展示文本消息流，便于黑客松演示核心链路。</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.userTabs}>
        {matches.map((item) => {
          const candidate = candidateMap[item.userId];
          if (!candidate) {
            return null;
          }

          const active = candidate.id === chatUserId;
          return (
            <Pressable
              key={candidate.id}
              onPress={() => setSelectedChatUser(candidate.id)}
              style={({ pressed }) => [
                styles.userTab,
                active && styles.userTabActive,
                pressed && styles.pressed,
              ]}>
              <Text style={active ? styles.userTabTextActive : styles.userTabText}>{candidate.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {!chatUser ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>暂无聊天对象，请先去匹配页选择对象。</Text>
        </View>
      ) : (
        <>
          <View style={styles.chatHeader}>
            <Text style={styles.chatTitle}>与 {chatUser.name} 的对话</Text>
            {isMuted ? <Text style={styles.mutedText}>对方已被禁言</Text> : null}
          </View>

          <ScrollView style={styles.messageList} contentContainerStyle={styles.messageContent}>
            {messages.length === 0 ? (
              <Text style={styles.emptyConversation}>还没有消息，发送第一句吧。</Text>
            ) : (
              messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageBubble,
                    message.sender === 'me'
                      ? styles.meBubble
                      : message.sender === 'system'
                        ? styles.systemBubble
                        : styles.themBubble,
                  ]}>
                  <Text
                    style={
                      message.sender === 'me'
                        ? styles.meText
                        : message.sender === 'system'
                          ? styles.systemText
                          : styles.themText
                    }>
                    {message.text}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="输入消息"
              placeholderTextColor="#8b95a5"
              style={styles.input}
            />
            <Pressable
              onPress={() => {
                if (chatUserId) {
                  sendMessage(chatUserId, draft);
                  setDraft('');
                }
              }}
              style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]}>
              <Text style={styles.sendText}>发送</Text>
            </Pressable>
          </View>

          <Pressable
            disabled={isMuted || !chatUserId}
            onPress={() => {
              if (chatUserId) {
                simulateIncomingMessage(chatUserId, '收到，你这个观点我愿意继续聊。');
              }
            }}
            style={({ pressed }) => [
              styles.replyButton,
              (isMuted || !chatUserId) && styles.replyDisabled,
              pressed && !isMuted && styles.pressed,
            ]}>
            <Text style={styles.replyText}>模拟对方回复</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#f4f7fb',
    padding: 16,
    gap: 12,
  },
  topBar: {
    borderRadius: 14,
    padding: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  topDesc: {
    color: '#516074',
    lineHeight: 18,
  },
  userTabs: {
    gap: 8,
  },
  userTab: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#c9d4e2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  userTabActive: {
    borderColor: '#de5f33',
    backgroundColor: '#fff2ec',
  },
  userTabText: {
    color: '#475569',
    fontWeight: '600',
  },
  userTabTextActive: {
    color: '#9a3412',
    fontWeight: '700',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#4b5563',
    fontWeight: '600',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatTitle: {
    color: '#111827',
    fontWeight: '800',
    fontSize: 16,
  },
  mutedText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '700',
  },
  messageList: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe2ec',
  },
  messageContent: {
    padding: 12,
    gap: 10,
  },
  emptyConversation: {
    color: '#64748b',
    textAlign: 'center',
    marginTop: 20,
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  meBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#de5f33',
  },
  themBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#e7eef7',
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: '#fee2e2',
  },
  meText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  themText: {
    color: '#1e293b',
  },
  systemText: {
    color: '#991b1b',
    fontWeight: '700',
    fontSize: 12,
  },
  composer: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cad6e4',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    color: '#1e293b',
  },
  sendButton: {
    borderRadius: 12,
    backgroundColor: '#de5f33',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  sendText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  replyButton: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#de5f33',
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  replyDisabled: {
    opacity: 0.4,
  },
  replyText: {
    color: '#9a3412',
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
