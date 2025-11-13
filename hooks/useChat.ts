'use client';

import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface Message {
  _id?: string;
  type: 'global' | 'private';
  senderUsn: string;
  senderName: string;
  recipientUsn?: string;
  message: string;
  createdAt?: Date;
  timestamp?: Date;
}

interface OnlineUser {
  usn: string;
  studentName?: string;
  name?: string;
  department?: string;
}

export function useChat(currentUsn: string, currentName: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [globalMessages, setGlobalMessages] = useState<Message[]>([]);
  const [privateMessages, setPrivateMessages] = useState<Record<string, Message[]>>({});
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Initialize socket connection
  useEffect(() => {
    console.log(' Initializing Socket.io connection for:', currentUsn);
    
    // Use polling transport for Next.js 16 compatibility
    const socketInstance = io({
      path: '/api/socket',
      addTrailingSlash: false,
      transports: ['polling'], // Force polling (no websocket in dev with Next.js 16)
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
      timeout: 30000,
      forceNew: true,
    });

    socketInstance.on('connect', () => {
      console.log(' Connected to Socket.io - ID:', socketInstance.id);
      setIsConnected(true);
      setConnectionError(null);
      
      // Join with user info
      socketInstance.emit('join', { usn: currentUsn, name: currentName });
      console.log('📤 Sent join event');
      
      // Request online users after a short delay
      setTimeout(() => {
        socketInstance.emit('request-online-users');
      }, 500);
      
      // Update online status in database
      fetch('/api/chat/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOnline: true }),
      }).catch(err => console.error('Failed to update status:', err));
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('❌ Disconnected:', reason);
      setIsConnected(false);
      setOnlineUsers([]);
      
      if (reason === 'io server disconnect') {
        // Server disconnected, try to reconnect
        socketInstance.connect();
      }
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Connection error:', error.message);
      setConnectionError('Connection failed - retrying with polling...');
      setIsConnected(false);
    });

    socketInstance.on('error', (error) => {
      console.error(' Socket error:', error);
    });

    // Listen for online users list
    socketInstance.on('online-users-list', (data: { users: OnlineUser[] }) => {
      console.log(' Received online users:', data.users.length);
      setOnlineUsers(data.users);
    });

    // Listen for new global messages
    socketInstance.on('new-global-message', (data: Message) => {
      console.log(' New global message from:', data.senderName);
      setGlobalMessages((prev) => {
        // Prevent duplicates
        const exists = prev.some(m => 
          m.message === data.message && 
          m.senderUsn === data.senderUsn &&
          Math.abs(new Date(m.timestamp || m.createdAt || 0).getTime() - new Date(data.timestamp || data.createdAt || 0).getTime()) < 2000
        );
        
        if (exists) {
          console.log('  Duplicate message detected, skipping');
          return prev;
        }
        
        return [...prev, data];
      });
    });

    // Listen for new private messages
    socketInstance.on('new-private-message', (data: Message) => {
      console.log('📨 New private message');
      const otherUsn = data.senderUsn === currentUsn ? data.recipientUsn! : data.senderUsn;
      setPrivateMessages((prev) => ({
        ...prev,
        [otherUsn]: [...(prev[otherUsn] || []), data],
      }));
    });

    // Listen for user online
    socketInstance.on('user-online', (data: { usn: string; name: string; totalOnline: number }) => {
      console.log(' User online:', data.name, '| Total:', data.totalOnline);
      
      if (data.usn !== currentUsn) {
        setOnlineUsers((prev) => {
          const exists = prev.some(u => u.usn === data.usn);
          if (exists) return prev;
          return [...prev, { usn: data.usn, name: data.name, studentName: data.name }];
        });
      }
    });

    // Listen for user offline
    socketInstance.on('user-offline', (data: { usn: string; totalOnline: number }) => {
      console.log(' User offline:', data.usn, '| Total:', data.totalOnline);
      setOnlineUsers((prev) => prev.filter((u) => u.usn !== data.usn));
    });

    // Typing indicators
    socketInstance.on('user-typing-global', (data: { usn: string; name: string }) => {
      if (data.usn !== currentUsn) {
        setTypingUsers((prev) => new Set(prev).add(data.name));
        setTimeout(() => {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(data.name);
            return newSet;
          });
        }, 3000);
      }
    });

    setSocket(socketInstance);

    // Cleanup
    return () => {
      console.log(' Cleaning up socket connection');
      
      fetch('/api/chat/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOnline: false }),
      }).catch(err => console.error('Failed to update offline status:', err));
      
      socketInstance.close();
    };
  }, [currentUsn, currentName]);

  // Fetch initial messages
  useEffect(() => {
    console.log(' Fetching initial messages...');
    fetchGlobalMessages();
  }, []);

  const fetchGlobalMessages = async () => {
    try {
      const res = await fetch('/api/chat/global');
      const data = await res.json();
      if (data.success) {
        console.log('✅ Loaded', data.messages.length, 'global messages');
        setGlobalMessages(data.messages);
      }
    } catch (error) {
      console.error(' Error fetching global messages:', error);
    }
  };

  const fetchPrivateMessages = async (otherUsn: string) => {
    try {
      const res = await fetch(`/api/chat/private?usn=${otherUsn}`);
      const data = await res.json();
      if (data.success) {
        setPrivateMessages((prev) => ({
          ...prev,
          [otherUsn]: data.messages,
        }));
      }
    } catch (error) {
      console.error(' Error fetching private messages:', error);
    }
  };

  const sendGlobalMessage = useCallback(
    async (message: string) => {
      if (!socket || !message.trim()) return;

      console.log('📤 Sending global message');

      try {
        const res = await fetch('/api/chat/global', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message }),
        });

        if (res.ok) {
          socket.emit('send-global-message', { message });
          console.log(' Message sent via Socket.io');
        } else {
          console.error(' Failed to save message to database');
        }
      } catch (error) {
        console.error(' Error sending message:', error);
      }
    },
    [socket]
  );

  const sendPrivateMessage = useCallback(
    async (recipientUsn: string, message: string) => {
      if (!socket || !message.trim()) return;

      try {
        const res = await fetch('/api/chat/private', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipientUsn, message }),
        });

        if (res.ok) {
          socket.emit('send-private-message', { recipientUsn, message });
        }
      } catch (error) {
        console.error(' Error sending private message:', error);
      }
    },
    [socket]
  );

  const sendTypingIndicator = useCallback(
    (isGlobal: boolean, recipientUsn?: string) => {
      if (!socket) return;

      if (isGlobal) {
        socket.emit('typing-global');
      } else if (recipientUsn) {
        socket.emit('typing-private', { recipientUsn });
      }
    },
    [socket]
  );

  const requestOnlineUsers = useCallback(() => {
    if (!socket) return;
    socket.emit('request-online-users');
  }, [socket]);

  return {
    isConnected,
    globalMessages,
    privateMessages,
    onlineUsers,
    typingUsers,
    sendGlobalMessage,
    sendPrivateMessage,
    sendTypingIndicator,
    fetchPrivateMessages,
    requestOnlineUsers,
    connectionError,
  };
}
