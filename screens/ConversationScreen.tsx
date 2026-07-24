import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import { ChatMessage, ChatReply, ConversationError, ConversationMode, sendMessage } from '../lib/conversation';
import { isSpeechRecognitionSupported, recognizeSpeech } from '../lib/speechRecognition';
import { speak } from '../lib/speech';
import { Scenario } from '../lib/scenarios';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Track } from '../lib/types';

type DisplayMessage = { role: 'user'; text: string } | { role: 'assistant'; reply: ChatReply };

type Status = 'thinking' | 'idle' | 'listening' | 'error';

const KICKOFF_MESSAGE = 'Please greet me and start the conversation.';

export default function ConversationScreen({
  track,
  mode,
  scenario,
  onBack,
}: {
  track: Track;
  mode: ConversationMode;
  scenario?: Scenario;
  onBack: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [apiMessages, setApiMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<Status>('thinking');
  const [errorMessage, setErrorMessage] = useState('');

  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    kickoff();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function kickoff() {
    setStatus('thinking');
    try {
      const reply = await sendMessage(track, mode, scenario?.prompt, [{ role: 'user', content: KICKOFF_MESSAGE }]);
      setDisplayMessages([{ role: 'assistant', reply }]);
      setApiMessages([
        { role: 'user', content: KICKOFF_MESSAGE },
        { role: 'assistant', content: JSON.stringify(reply) },
      ]);
      setStatus('idle');
      speak(reply.reply_hanzi, track);
    } catch (err) {
      setErrorMessage(err instanceof ConversationError ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  }

  async function recordTurn() {
    if (status !== 'idle') return;
    setStatus('listening');
    try {
      const transcript = await recognizeSpeech(track);
      const updatedDisplay: DisplayMessage[] = [...displayMessages, { role: 'user', text: transcript }];
      const updatedApi: ChatMessage[] = [...apiMessages, { role: 'user', content: transcript }];
      setDisplayMessages(updatedDisplay);
      setApiMessages(updatedApi);
      setStatus('thinking');

      const reply = await sendMessage(track, mode, scenario?.prompt, updatedApi);
      setDisplayMessages((prev) => [...prev, { role: 'assistant', reply }]);
      setApiMessages((prev) => [...prev, { role: 'assistant', content: JSON.stringify(reply) }]);
      setStatus('idle');
      speak(reply.reply_hanzi, track);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  }

  const reading = (item: ChatReply) => item.reply_reading;

  return (
    <View style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}>
      <View style={styles.topRow}>
        <AnimatedPressable onPress={onBack}>
          <Text style={styles.backLabel}>✕</Text>
        </AnimatedPressable>
        <Text style={styles.headerTitle}>{scenario ? scenario.title : 'Free Chat'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.messages} contentContainerStyle={styles.messagesContent}>
        {displayMessages.map((msg, i) =>
          msg.role === 'user' ? (
            <View key={i} style={styles.userBubble}>
              <Text style={styles.userText}>{msg.text}</Text>
            </View>
          ) : (
            <View key={i} style={styles.assistantBubble}>
              <Text style={styles.assistantHanzi}>{msg.reply.reply_hanzi}</Text>
              <Text style={styles.assistantReading}>{reading(msg.reply)}</Text>
              <Text style={styles.assistantEnglish}>{msg.reply.reply_english}</Text>
              {msg.reply.correction && (
                <View style={styles.correctionBox}>
                  <Text style={styles.correctionText}>💡 {msg.reply.correction}</Text>
                </View>
              )}
            </View>
          )
        )}
        {status === 'thinking' && <Text style={styles.thinkingText}>Thinking…</Text>}
        {status === 'error' && <Text style={styles.errorText}>{errorMessage}</Text>}
      </ScrollView>

      <View style={styles.controls}>
        {!supported && (
          <Text style={styles.message}>Talking needs Chrome's speech recognition — open this app in Chrome on the web.</Text>
        )}
        {supported && status !== 'error' && (
          <AnimatedPressable style={[styles.recordButton, status !== 'idle' && styles.recordButtonDisabled]} onPress={recordTurn}>
            <Text style={styles.recordLabel}>
              {status === 'listening' ? 'LISTENING…' : status === 'thinking' ? 'WAIT…' : '🎤 TAP TO SPEAK'}
            </Text>
          </AnimatedPressable>
        )}
        {status === 'error' && (
          <AnimatedPressable style={styles.recordButton} onPress={displayMessages.length === 0 ? kickoff : recordTurn}>
            <Text style={styles.recordLabel}>TRY AGAIN</Text>
          </AnimatedPressable>
        )}
      </View>
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.space16 },
    backLabel: { color: theme.fgDim, fontSize: 16 },
    headerTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18 },
    messages: { flex: 1 },
    messagesContent: { gap: space.space12, paddingBottom: space.space16 },
    userBubble: { alignSelf: 'flex-end', backgroundColor: theme.primary, borderRadius: radius.card, padding: space.cardPadding, maxWidth: '80%' },
    userText: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 14 },
    assistantBubble: {
      alignSelf: 'flex-start',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      maxWidth: '85%',
    },
    assistantHanzi: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 22 },
    assistantReading: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space6 },
    assistantEnglish: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space4, fontStyle: 'italic' },
    correctionBox: { marginTop: space.space8, paddingTop: space.space8, borderTopWidth: border.hairline, borderTopColor: theme.border },
    correctionText: { color: theme.secondary, fontFamily: theme.monoFont, fontSize: 11 },
    thinkingText: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12, alignSelf: 'center' },
    errorText: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 12, alignSelf: 'center', textAlign: 'center' },
    controls: { paddingVertical: space.space16, alignItems: 'center' },
    recordButton: { backgroundColor: theme.primary, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space32 },
    recordButtonDisabled: { opacity: 0.6 },
    recordLabel: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700', letterSpacing: 1 },
    message: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center' },
  });
}
