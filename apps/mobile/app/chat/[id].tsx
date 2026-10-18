import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getApi } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAuth } from '@/lib/auth';
import { Photo } from '@/components/Photo';
import { Avatar, BackButton, Icon, RoundButton } from '@/components/ui';
import { toHome, type RawListing } from '@/lib/data';
import { colors, radius } from '@/lib/theme';

interface Msg {
  id: string;
  chatId: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export default function ChatDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me } = useAuth();
  const myId = me?.user.id;
  const listRef = useRef<FlatList<Msg>>(null);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const router = useRouter();
  const { data: chats } = useQuery({
    queryKey: ['chats'],
    queryFn: async () =>
      (await getApi().chats.list()) as unknown as { id: string; listingId: string; sellerId: string; listing: { title: string } | null }[],
  });
  const chat = chats?.find((c) => c.id === id);
  const { data: listing } = useQuery({
    queryKey: ['listing-raw', chat?.listingId],
    enabled: Boolean(chat?.listingId),
    staleTime: 5 * 60_000,
    queryFn: async () => (await getApi().listings.get(chat!.listingId)) as unknown as RawListing,
  });
  const isJob = listing?.type === 'job';
  const home = listing && !isJob ? toHome(listing) : null;

  const { data, isLoading } = useQuery({
    queryKey: ['chat', id, 'messages'],
    queryFn: async () => {
      const res = (await getApi().chats.messages(id)) as unknown as { items: Msg[]; cursor: string | null };
      return res.items;
    },
  });

  useEffect(() => {
    if (data) setMessages(data);
  }, [data]);

  useEffect(() => {
    if (!id) return;
    let cleanup = () => {};
    let active = true;

    void (async () => {
      const socket = await getSocket();
      if (!socket || !active) return;
      const sub = () => socket.emit('chat:subscribe', id);
      if (socket.connected) sub();
      else socket.once('connect', sub);

      const onMessage = (payload: Msg) => {
        if (payload.chatId !== id) return;
        setMessages((prev) =>
          prev.some((m) => m.id === payload.id) ? prev : [...prev, payload],
        );
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
      };
      socket.on('chat:message', onMessage);
      cleanup = () => {
        socket.emit('chat:unsubscribe', id);
        socket.off('chat:message', onMessage);
      };

      // Mark as read on open
      try {
        await getApi().chats.read(id);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      active = false;
      cleanup();
    };
  }, [id]);

  const send = async (text?: string) => {
    const body = (text ?? draft).trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const msg = (await getApi().chats.send(id, body)) as unknown as Msg;
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      if (text === undefined) setDraft('');
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    } finally {
      setSending(false);
    }
  };

  const title = chat?.listing?.title ?? listing?.title ?? 'Suhbat';
  const iAmSeller = chat?.sellerId === myId;
  const name = iAmSeller ? (isJob ? 'Nomzod' : 'Xaridor') : isJob ? 'Ish beruvchi' : 'Sotuvchi';
  const quick = isJob
    ? ['Qachon suhbatga borsam boʻladi?', 'Ish vaqti qanday?', 'Maosh kelishiladimi?']
    : ['Koʻrishga qachon borsam boʻladi?', 'Manzilni yuboring', 'Narxda kelishamizmi?'];
  const goToListing = () => chat && router.push(isJob ? `/job/${chat.listingId}` : `/listing/${chat.listingId}`);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <BackButton />
        <View>
          <Avatar name={name} size={44} />
          <View style={styles.online} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.headerSub}>Eʼlon boʻyicha suhbat</Text>
        </View>
        <RoundButton
          icon="phone"
          label="Qoʻngʻiroq"
          onPress={() => Alert.alert('Qoʻngʻiroq', 'Telefon raqamini chatda soʻrang — ilova ichidan qoʻngʻiroq tez orada.')}
          style={{ backgroundColor: colors.green, width: 44, height: 44 }}
          iconColor={colors.white}
        />
      </View>
      {chat ? (
        <Pressable onPress={goToListing} style={styles.preview} accessibilityRole="link">
          {home ? (
            <Photo seed={chat.listingId} source={home.images[0]} style={styles.previewImg} />
          ) : (
            <View style={[styles.previewImg, { backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' }]}>
              <Icon name="briefcase" size={20} color={colors.goldInk} />
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: colors.ink }} numberOfLines={1}>
              {title}
            </Text>
            <Text style={{ fontWeight: '800', color: colors.ink, fontSize: 15 }}>{home ? `${home.price}${home.unit ? ` ${home.unit}` : ''}` : 'Vakansiya'}</Text>
          </View>
          <Text style={styles.previewLink}>Koʻrish</Text>
        </Pressable>
      ) : null}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.green} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.messages}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <View style={styles.hint}>
                <Text style={styles.hintText}>Salomlashing va eʼlon haqida savol bering. Oldindan pul oʻtkazmang.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const mine = item.senderId === myId;
              return (
                <View style={[styles.msgRow, mine ? styles.msgRowMine : styles.msgRowTheirs]}>
                  <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                    <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{item.body}</Text>
                    <Text style={[styles.bubbleTime, mine && { color: 'rgba(255,255,255,0.7)' }]}>
                      {new Date(item.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quick} keyboardShouldPersistTaps="handled">
            {quick.map((t) => (
              <Pressable key={t} onPress={() => send(t)} style={styles.quickItem} disabled={sending}>
                <Text style={styles.quickText}>{t}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.composer}>
            <Pressable
              accessibilityLabel="Rasm biriktirish"
              onPress={() => Alert.alert('Tez orada', 'Rasm yuborish keyingi yangilanishda qoʻshiladi.')}
              style={styles.attach}
            >
              <Icon name="image" size={20} />
            </Pressable>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Xabar yozing…"
              placeholderTextColor={colors.dim}
              style={styles.composerInput}
              multiline
            />
            <Pressable
              accessibilityLabel="Yuborish"
              style={({ pressed }) => [styles.sendBtn, (pressed || sending || !draft.trim()) && { opacity: 0.5 }]}
              onPress={() => send()}
              disabled={sending || !draft.trim()}
            >
              <Icon name="arrow-up" size={20} color={colors.white} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  headerTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  headerSub: { color: colors.muted, fontSize: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  messages: { padding: 16, gap: 8, flexGrow: 1 },
  hint: { alignSelf: 'center', marginTop: 24, padding: 14, borderRadius: 18, backgroundColor: colors.goldWash, maxWidth: 300 },
  hintText: { color: colors.goldInk, fontSize: 13, textAlign: 'center', lineHeight: 18 },
  msgRow: { flexDirection: 'row' },
  msgRowMine: { justifyContent: 'flex-end' },
  msgRowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6, borderRadius: 22, gap: 2 },
  bubbleMine: { backgroundColor: colors.green, borderBottomRightRadius: 6 },
  bubbleTheirs: { backgroundColor: colors.surface, borderBottomLeftRadius: 6 },
  bubbleText: { color: colors.ink, fontSize: 15, lineHeight: 21 },
  bubbleTextMine: { color: colors.white },
  bubbleTime: { alignSelf: 'flex-end', fontSize: 10, color: colors.muted },
  composer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 14, paddingVertical: 8, gap: 8 },
  attach: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 1 },
  quick: { gap: 6, paddingHorizontal: 14, paddingBottom: 4 },
  quickItem: { height: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: '#C9DCCF', backgroundColor: colors.surface, justifyContent: 'center' },
  quickText: { fontSize: 13, fontWeight: '600', color: '#123F26' },
  online: { position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.greenBright, borderWidth: 2, borderColor: colors.ground },
  preview: { marginHorizontal: 14, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 18, backgroundColor: colors.surface },
  previewImg: { width: 48, height: 48, borderRadius: 12 },
  previewLink: { fontSize: 13, fontWeight: '700', color: colors.green, paddingRight: 6 },
  composerInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 12,
    color: colors.ink,
    fontSize: 15,
  },
  sendBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
});
