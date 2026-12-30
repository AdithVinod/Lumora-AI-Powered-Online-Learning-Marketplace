import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { fetchConversations } from "./chatApi";

const ChatContext = createContext(null);
export const useChat = () => useContext(ChatContext);

// The API address (…/api) minus the path is where Socket.IO lives
const socketUrl = () =>
  import.meta.env.VITE_SOCKET_URL ||
  new URL(import.meta.env.VITE_API_URL, window.location.href).origin;

const idFromToken = (token) => {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part)).id ?? null;
  } catch {
    return null;
  }
};

export default function ChatProvider({ children }) {
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const loggedIn = Boolean(token);

  const canChat = Boolean(
    user?.roles?.some((r) => r === "student" || r === "tutor"),
  );
  const [conversations, setConversations] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const tokenRef = useRef(token);
  tokenRef.current = token;
  const meId = useMemo(() => (token ? idFromToken(token) : null), [token]);
  const meRef = useRef(meId);
  meRef.current = meId;
  const handlers = useRef(new Set());

  const reload = useCallback(async () => {
    try {
      const data = await fetchConversations();
      setConversations(data.conversations);
    } catch {
      /* the next event or page visit will try again */
    }
  }, []);

  useEffect(() => {
    if (!loggedIn || !canChat) {
      setConversations([]);
      setConnected(false);
      return undefined;
    }

    // The token is read fresh on every (re)connect, so a refreshed token just works
    const socket = io(socketUrl(), {
      auth: (cb) => cb({ token: tokenRef.current }),
    });
    socketRef.current = socket;
    let retried = false;

    socket.on("connect", () => {
      retried = false;
      setConnected(true);
      reload(); // also catches up on anything missed while offline
    });
    socket.on("disconnect", () => setConnected(false));

    // Server-side auth errors are not retried automatically. An expired token is fixed by
    // making any API call: the axios interceptor refreshes it, then we reconnect.
    socket.on("connect_error", async (err) => {
      setConnected(false);
      if (err.message === "TOKEN_EXPIRED" && !retried) {
        retried = true;
        await reload();
        socket.connect();
      }
    });

    socket.on("message:new", (data) => {
      handlers.current.forEach((fn) => fn(data));
      setConversations((list) => {
        const i = list.findIndex(
          (c) =>
            c.course._id === data.courseId && c.student._id === data.studentId,
        );
        if (i === -1) {
          reload(); // first message of a brand new conversation: fetch names and course title
          return list;
        }
        const mine = data.message.sender === meRef.current;
        const updated = {
          ...list[i],
          lastMessage: {
            text: data.message.text.slice(0, 120),
            sender: data.message.sender,
            at: data.message.createdAt,
          },
          unread: mine ? list[i].unread : list[i].unread + 1,
        };
        return [updated, ...list.filter((_, k) => k !== i)];
      });
    });

    socket.on("conversation:read", ({ courseId, studentId }) =>
      setConversations((list) =>
        list.map((c) =>
          c.course._id === courseId && c.student._id === studentId
            ? { ...c, unread: 0 }
            : c,
        ),
      ),
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [loggedIn, canChat, reload]);

  const send = useCallback(
    (courseId, studentId, text) =>
      new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket?.connected)
          return reject(new Error("Not connected. Trying to reconnect…"));
        socket
          .timeout(8000)
          .emit("message:send", { courseId, studentId, text }, (err, res) => {
            if (err)
              return reject(
                new Error("The server did not answer. Please try again."),
              );
            return res.ok
              ? resolve(res.message)
              : reject(new Error(res.message));
          });
      }),
    [],
  );

  const markRead = useCallback((courseId, studentId) => {
    socketRef.current?.emit("conversation:read", { courseId, studentId });
  }, []);

  const onMessage = useCallback((fn) => {
    handlers.current.add(fn);
    return () => handlers.current.delete(fn);
  }, []);

  const value = useMemo(
    () => ({
      conversations,
      unreadTotal: conversations.reduce((n, c) => n + c.unread, 0),
      connected,
      meId,
      reload,
      send,
      markRead,
      onMessage,
    }),
    [conversations, connected, meId, reload, send, markRead, onMessage],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
