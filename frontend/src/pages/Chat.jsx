import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MessageSquare } from 'lucide-react';

const Chat = () => {
  const { username } = useParams();
  const [messages, setMessages] = useState([]);
  const [relationKey, setRelationKey] = useState('');
  const [currUser, setCurrUser] = useState('');
  const [friend, setFriend] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const boardRef = useRef(null);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  const fetchChatDetails = async () => {
    try {
      const response = await fetch(`/api/chat/${encodeURIComponent(username)}/`, {
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        setRelationKey(data.relation_key);
        setCurrUser(data.curr_user);
        setFriend(data.friend);
        setMessages(data.messages || []);
      } else {
        const data = await response.json();
        setError(data.error || 'You cannot chat with this user.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred loading chat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChatDetails();
  }, [username]);

  // Establish WebSocket connection when relationKey is fetched
  useEffect(() => {
    if (!relationKey) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
    const wsUrl = `${wsProtocol}${window.location.host}/ws/chat/${relationKey}/`;
    
    console.log("Connecting to WebSocket:", wsUrl);
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const currentTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
      setMessages((prev) => [
        ...prev,
        {
          sender_name: data.sender,
          receiver_name: data.sender === currUser ? friend : currUser,
          description: data.message,
          time: currentTime
        }
      ]);
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socket.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    return () => {
      socket.close();
    };
  }, [relationKey, currUser, friend]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (boardRef.current) {
      boardRef.current.scrollTop = boardRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socketRef.current) return;

    // Send payload matching the consumer specification
    socketRef.current.send(JSON.stringify({
      message: newMessage,
      sender_name: currUser,
      receiver_name: friend
    }));

    setNewMessage('');
  };

  if (loading) {
    return (
      <div className="app-container">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div className="spinner"></div>
          <span style={{ color: 'var(--text-secondary)' }}>Loading chat...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="card-wrapper" style={{ height: 'auto', padding: '32px 24px', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>Access Denied</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error}</p>
          <button onClick={() => navigate('/home')} className="btn-primary" style={{ width: 'auto', display: 'inline-flex' }}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="card-wrapper">
        {/* Top Navbar */}
        <div className="top-navbar" style={{ padding: '12px 20px' }}>
          <button onClick={() => navigate('/home')} className="btn-secondary" style={{ padding: '8px' }}>
            <ArrowLeft size={18} />
          </button>
          <Link to={`/user/${friend}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', flexGrow: 1, textAlign: 'center', marginRight: '34px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>{friend}</h2>
            <span style={{ fontSize: '11px', color: 'var(--success)', display: 'block', fontWeight: '500' }}>Active Chatroom</span>
          </Link>
        </div>

        {/* Message Board */}
        <div
          ref={boardRef}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            backgroundColor: 'rgba(12, 14, 18, 0.4)'
          }}
        >
          {messages.length === 0 ? (
            <div style={{
              margin: 'auto',
              textAlign: 'center',
              color: 'var(--text-muted)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px'
            }}>
              <MessageSquare size={36} />
              <p style={{ fontSize: '14px' }}>No messages yet. Say hello!</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isMe = msg.sender_name === currUser;
              return (
                <div
                  key={index}
                  style={{
                    maxWidth: '75%',
                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start',
                    gap: '4px'
                  }}
                >
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: isMe ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                      background: isMe 
                        ? 'linear-gradient(135deg, var(--accent-purple), #7b29e0)' 
                        : 'var(--border-color)',
                      color: '#ffffff',
                      fontSize: '15px',
                      lineHeight: '1.4',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                    }}
                  >
                    {msg.description}
                  </div>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {msg.time}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Chat Input Area */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
          <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              style={{ flex: 1, padding: '12px 16px' }}
            />
            <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 18px' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;
