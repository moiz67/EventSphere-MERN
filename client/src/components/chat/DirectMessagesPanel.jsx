import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, User } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const DirectMessagesPanel = ({ title, subtitle, emptyHint }) => {
  const { user } = useAuth();
  const socket = useSocket();
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const endRef = useRef(null);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const convRes = await api.get('/messages/conversations');
        const map = new Map();
        (convRes.data || []).forEach((c) => {
          if (c.user?._id) {
            map.set(c.user._id, {
              _id: c.user._id,
              name: c.user.name,
              role: c.user.role,
              company: c.user.company,
              lastMessage: c.lastMessage
            });
          }
        });

        // Also offer exhibitors as contacts if attendee has no conversations yet
        if (user?.role === 'attendee') {
          const exRes = await api.get('/exhibitors').catch(() => ({ data: [] }));
          (exRes.data || []).slice(0, 8).forEach((ex) => {
            const uid = ex.userId?._id || ex.userId;
            if (uid && uid !== user._id && !map.has(uid)) {
              map.set(uid, {
                _id: uid,
                name: ex.companyName || ex.userId?.name || 'Exhibitor',
                role: 'exhibitor',
                company: ex.category,
                lastMessage: `Booth ${ex.boothNumber || 'TBD'}`
              });
            }
          });
        }

        const list = Array.from(map.values());
        setContacts(list);
        if (list.length > 0 && !selectedContact) {
          setSelectedContact(list[0]);
        }
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) loadContacts();
  }, [user?._id, user?.role]);

  useEffect(() => {
    if (!selectedContact?._id) return;
    const loadMessages = async () => {
      try {
        const res = await api.get(`/messages/${selectedContact._id}`);
        setMessages(res.data || []);
      } catch (err) {
        console.error(err.message);
      }
    };
    loadMessages();
  }, [selectedContact?._id]);

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = (msg) => {
      if (
        selectedContact &&
        (msg.senderId === selectedContact._id || msg.receiverId === selectedContact._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on('new_message', onNewMessage);
    return () => socket.off('new_message', onNewMessage);
  }, [socket, selectedContact]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedContact?._id) return;
    const content = input.trim();
    setInput('');
    try {
      const res = await api.post('/messages', {
        receiverId: selectedContact._id,
        content
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-3" style={{ minHeight: '72vh' }}>
      <div>
        <h4 className="fw-bold mb-0" style={{ color: 'var(--heading-color)' }}>{title}</h4>
        <p className="text-muted small mb-0">{subtitle}</p>
      </div>

      <div className="row g-3 flex-grow-1">
        {/* Contacts List */}
        <div className="col-md-4">
          <div className="glass-card p-3 h-100 d-flex flex-column gap-2">
            <div className="small fw-bold text-uppercase text-muted px-2">Conversations</div>
            {loading ? (
              <div className="d-flex justify-content-center py-4"><div className="loading-spinner" /></div>
            ) : contacts.length === 0 ? (
              <div className="text-muted small p-3 text-center">{emptyHint}</div>
            ) : (
              contacts.map((c) => (
                <button
                  key={c._id}
                  onClick={() => setSelectedContact(c)}
                  className={`btn text-start p-2.5 rounded-3 d-flex align-items-center gap-2.5 border ${
                    selectedContact?._id === c._id ? 'btn-primary-custom' : 'btn-outline-custom'
                  }`}
                >
                  <div className="rounded-circle p-2 d-flex align-items-center justify-content-center flex-shrink-0" style={{ background: 'var(--bg-subtle)' }}>
                    <User size={16} />
                  </div>
                  <div className="overflow-hidden">
                    <div className="fw-bold small text-truncate">{c.name}</div>
                    <div className="text-truncate" style={{ fontSize: '11px', opacity: 0.8 }}>{c.lastMessage || c.role}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="col-md-8">
          <div className="glass-card p-3 p-md-4 h-100 d-flex flex-column" style={{ minHeight: '460px', maxHeight: '68vh' }}>
            {!selectedContact ? (
              <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center text-muted">
                <MessageSquare size={36} className="mb-2 opacity-50" />
                <div className="small">Select a conversation to start messaging</div>
              </div>
            ) : (
              <>
                <div className="border-bottom pb-2 mb-3 d-flex justify-content-between align-items-center" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="fw-bold" style={{ color: 'var(--heading-color)' }}>{selectedContact.name}</div>
                    <div className="small text-muted text-capitalize">{selectedContact.role}</div>
                  </div>
                </div>

                <div className="flex-grow-1 overflow-y-auto d-flex flex-column gap-2.5 mb-3 pe-1">
                  {messages.length === 0 ? (
                    <div className="text-center text-muted small my-auto">No messages yet. Say hello!</div>
                  ) : (
                    messages.map((m, idx) => {
                      const isMine = (m.senderId?._id || m.senderId)?.toString() === user?._id?.toString();
                      return (
                        <div key={m._id || idx} className={`d-flex flex-column ${isMine ? 'align-items-end' : 'align-items-start'}`}>
                          <div
                            className="p-2.5 px-3 rounded-3 max-w-md small"
                            style={{
                              background: isMine ? 'var(--primary-gradient)' : 'var(--bg-subtle)',
                              color: isMine ? 'var(--primary-btn-text)' : 'var(--text-main)'
                            }}
                          >
                            {m.content}
                          </div>
                          <span className="text-muted mt-1" style={{ fontSize: '10px' }}>
                            {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form onSubmit={handleSend} className="d-flex gap-2 border-top pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Message ${selectedContact.name}...`}
                    className="form-control"
                  />
                  <button type="submit" className="btn btn-primary-custom px-4 d-flex align-items-center gap-2">
                    <Send size={16} /> Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectMessagesPanel;
