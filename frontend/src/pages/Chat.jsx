import { useEffect, useMemo, useRef, useState } from 'react';
import { getConnectedUsers, getMessages, sendMessage } from '../services/api';
import { Loader2, Send } from 'lucide-react';

function initials(name) {
  return (name || 'U').trim().slice(0, 1).toUpperCase();
}

export default function Chat() {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  const selectedId = selected?.id;

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoadingUsers(true);
      setError('');
      try {
        const res = await getConnectedUsers();
        if (!alive) return;
        setUsers(res.data || []);
        if (!selected && (res.data || []).length) setSelected(res.data[0]);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.detail || 'Failed to load connected users.');
      } finally {
        if (alive) setLoadingUsers(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchThread = async (markRead = true) => {
    if (!selectedId) return;
    setLoadingMessages(true);
    setError('');
    try {
      const res = await getMessages(selectedId, markRead);
      setMessages(res.data || []);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 0);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Failed to load messages.');
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchThread(true);
    // Poll every 3 seconds
    const t = setInterval(() => fetchThread(false), 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const onSend = async () => {
    if (!selectedId) return;
    const msg = text.trim();
    if (!msg) return;
    setSending(true);
    setError('');
    try {
      await sendMessage(selectedId, msg);
      setText('');
      await fetchThread(false);
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      setError(e?.response?.data?.detail || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const myId = useMemo(() => {
    try {
      const me = JSON.parse(localStorage.getItem('me_cache') || 'null');
      return me?.id || null;
    } catch {
      return null;
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Chat</h1>
        <p className="text-gray-600 dark:text-gray-400">Messages update every 3 seconds.</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* Sidebar */}
        <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 font-extrabold dark:text-white">
            Connected
          </div>
          <div className="p-2">
            {loadingUsers ? (
              <div className="p-4 text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading…
              </div>
            ) : users.length === 0 ? (
              <div className="p-4 text-gray-600 dark:text-gray-400">No connections yet.</div>
            ) : (
              <div className="space-y-1">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelected(u)}
                    className={`w-full text-left px-3 py-3 rounded-2xl transition flex items-center gap-3 ${
                      selectedId === u.id
                        ? 'bg-primary/10 border border-primary/20'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-extrabold">
                      {initials(u.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 dark:text-white truncate">{u.name}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                        {u.company || u.college || 'Student'} • {u.city || '—'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat window */}
        <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden flex flex-col min-h-[560px]">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="font-extrabold text-gray-900 dark:text-white">{selected?.name || 'Select a user'}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {selected ? `${selected.company || selected.college || 'Student'} • ${selected.city || '—'}` : '—'}
            </div>
          </div>

          <div className="flex-1 p-4 overflow-auto space-y-3">
            {loadingMessages ? (
              <div className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading messages…
              </div>
            ) : selectedId && messages.length === 0 ? (
              <div className="text-gray-600 dark:text-gray-400">Say hi to start the conversation.</div>
            ) : (
              messages.map((m) => {
                const mine = myId != null && m.sender_id === myId;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed border ${
                        mine
                          ? 'bg-primary text-white border-primary/30'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      {m.message}
                      <div className={`mt-1 text-[11px] opacity-80 ${mine ? 'text-white/90' : 'text-gray-500 dark:text-gray-400'}`}>
                        {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex gap-3">
              <input
                className="input-field flex-1"
                placeholder={selectedId ? 'Type a message…' : 'Select a user to chat'}
                value={text}
                disabled={!selectedId || sending}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSend();
                }}
              />
              <button
                type="button"
                onClick={onSend}
                disabled={!selectedId || sending || !text.trim()}
                className="btn-primary flex items-center gap-2"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

