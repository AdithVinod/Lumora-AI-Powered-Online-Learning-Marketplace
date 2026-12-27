import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Send, WifiOff } from "lucide-react";
import { useChat } from "./ChatProvider";
import { fetchMessages } from "./chatApi";
import { fetchCourseDetail } from "../student/courseApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

const short = (d) => {
  const date = new Date(d);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

function Avatar({ name, size = "h-10 w-10" }) {
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-[#F6EBD4] font-bold text-[#7A5410]`}
    >
      {name?.charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export default function ChatPage() {
  const chat = useChat();
  const [params, setParams] = useSearchParams();
  const courseId = params.get("course");
  const studentParam = params.get("student");

  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(null); // course info for a chat that has no messages yet
  const bottomRef = useRef(null);
  const stickToBottom = useRef(true);

  useEffect(() => {
    chat.reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The open conversation: tutors choose a student, students always talk to the course tutor
  const active = useMemo(
    () =>
      chat.conversations.find(
        (c) =>
          c.course._id === courseId &&
          (studentParam ? c.student._id === studentParam : c.as === "student"),
      ) ?? null,
    [chat.conversations, courseId, studentParam],
  );
  const asTutor = Boolean(studentParam);
  const studentId = asTutor ? studentParam : chat.meId; // who the student side is
  const apiStudent = asTutor ? studentParam : undefined; // students leave it out

  // A student opening a chat that has no messages yet needs the course and tutor names
  useEffect(() => {
    setPending(null);
    if (!courseId || studentParam || active) return;
    fetchCourseDetail(courseId)
      .then((d) =>
        setPending({
          title: d.course.title,
          tutor: d.course.tutor?.name,
          enrolled: d.enrolled,
        }),
      )
      .catch(() => setPending({ failed: true }));
  }, [courseId, studentParam, active]);

  // Load history when the open conversation changes
  const key = courseId ? `${courseId}:${asTutor ? studentParam : "me"}` : null;
  useEffect(() => {
    setMessages([]);
    setHasMore(false);
    setError("");
    if (!key) return;
    let cancelled = false;
    setLoading(true);
    fetchMessages(courseId, apiStudent)
      .then((d) => {
        if (cancelled) return;
        stickToBottom.current = true;
        setMessages(d.messages);
        setHasMore(d.hasMore);
      })
      .catch(
        (err) =>
          !cancelled &&
          setError(err.response?.data?.message || "Could not load messages"),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const markRead = useCallback(() => {
    if (courseId) chat.markRead(courseId, apiStudent);
  }, [chat, courseId, apiStudent]);

  // Opening a conversation with unread messages clears the badge
  useEffect(() => {
    if (active?.unread) markRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?._id, active?.unread]);

  // Live messages for the open conversation
  useEffect(
    () =>
      chat.onMessage((data) => {
        if (data.courseId !== courseId || data.studentId !== studentId) return;
        stickToBottom.current = true;
        setMessages((list) =>
          list.some((m) => m._id === data.message._id)
            ? list
            : [...list, data.message],
        );
      }),
    [chat, courseId, studentId],
  );

  useLayoutEffect(() => {
    if (stickToBottom.current)
      bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const loadEarlier = async () => {
    stickToBottom.current = false;
    try {
      const d = await fetchMessages(courseId, apiStudent, {
        before: messages[0]._id,
      });
      setMessages((list) => [...d.messages, ...list]);
      setHasMore(d.hasMore);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load earlier messages",
      );
    }
  };

  const submit = async (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setError("");
    try {
      const message = await chat.send(courseId, apiStudent, text);
      stickToBottom.current = true;
      setMessages((list) =>
        list.some((m) => m._id === message._id) ? list : [...list, message],
      );
      setDraft("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const open = (c) => {
    setParams(
      c.as === "tutor"
        ? { course: c.course._id, student: c.student._id }
        : { course: c.course._id },
    );
  };

  const title = active ? active.with.name : pending?.tutor || "Your tutor";
  const subtitle = active ? active.course.title : pending?.title || "";
  const hasThread = Boolean(
    courseId &&
    (active ||
      (!studentParam &&
        pending &&
        !pending.failed &&
        pending.enrolled !== false)),
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Doubts
        </h1>
        <p className="text-[#71817A]">
          Message your tutor about a course, or answer your students.
        </p>
      </div>

      {!chat.connected && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-[#F6EBD4] px-4 py-2 text-sm text-[#7A5410]"
        >
          <WifiOff size={16} /> Connecting to live chat… you can still read your
          messages.
        </p>
      )}

      <div
        className={`${card} grid h-[calc(100vh-14rem)] min-h-[460px] overflow-hidden lg:grid-cols-[320px_1fr]`}
      >
        {/* Conversation list */}
        <aside
          className={`${courseId ? "hidden lg:block" : "block"} overflow-y-auto border-r border-[#E4E8DF]`}
        >
          {chat.conversations.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#71817A]">
              No conversations yet. Students can start one from a course they
              are learning.
            </p>
          ) : (
            chat.conversations.map((c) => {
              const selected = active?._id === c._id;
              return (
                <button
                  key={c._id}
                  onClick={() => open(c)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full items-center gap-3 border-b border-[#E4E8DF] px-4 py-3 text-left hover:bg-[#F8F7F0] ${selected ? "bg-[#F8F7F0]" : ""}`}
                >
                  <Avatar name={c.with.name} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold">{c.with.name}</span>
                      <span className="shrink-0 text-xs text-[#71817A]">
                        {c.lastMessage?.at && short(c.lastMessage.at)}
                      </span>
                    </span>
                    <span className="block truncate text-xs text-[#71817A]">
                      {c.course.title} ·{" "}
                      {c.as === "tutor" ? "Your student" : "Your tutor"}
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-sm ${c.unread ? "font-semibold" : "text-[#71817A]"}`}
                      >
                        {c.lastMessage?.text}
                      </span>
                      {c.unread > 0 && (
                        <span className="grid min-w-5 shrink-0 place-items-center rounded-full bg-[#168568] px-1.5 text-xs font-bold text-white">
                          {c.unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </aside>

        {/* Thread */}
        <section
          className={`${courseId ? "flex" : "hidden lg:flex"} min-h-0 flex-col`}
        >
          {!hasThread ? (
            <div className="m-auto p-8 text-center text-[#71817A]">
              <MessageCircle className="mx-auto mb-2" />
              {courseId && pending?.failed
                ? "Could not open this chat."
                : courseId && pending?.enrolled === false
                  ? "Enroll in this course to message its tutor."
                  : "Select a conversation"}
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-[#E4E8DF] px-4 py-3">
                <button
                  onClick={() => setParams({})}
                  aria-label="Back to conversations"
                  className="lg:hidden"
                >
                  <ArrowLeft size={20} />
                </button>
                <Avatar name={title} />
                <div className="min-w-0">
                  <p className="truncate font-bold">{title}</p>
                  <p className="truncate text-xs text-[#71817A]">{subtitle}</p>
                </div>
              </header>

              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-[#F8F7F0] p-4">
                {hasMore && (
                  <button
                    onClick={loadEarlier}
                    className="mx-auto block text-sm font-semibold text-[#168568]"
                  >
                    Load earlier messages
                  </button>
                )}
                {loading && (
                  <p className="text-center text-sm text-[#71817A]">Loading…</p>
                )}
                {!loading && messages.length === 0 && (
                  <p className="pt-10 text-center text-sm text-[#71817A]">
                    {asTutor
                      ? "No messages yet."
                      : "Ask your question. Your tutor will see it here."}
                  </p>
                )}
                {messages.map((m) => {
                  const mine = m.sender === chat.meId;
                  return (
                    <div
                      key={m._id}
                      className={`flex ${mine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                          mine
                            ? "rounded-br-md bg-[#168568] text-white"
                            : "rounded-bl-md border border-[#E4E8DF] bg-white"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {m.text}
                        </p>
                        <p
                          className={`mt-1 text-right text-[10px] ${mine ? "text-white/70" : "text-[#71817A]"}`}
                        >
                          {short(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {error && (
                <p
                  role="alert"
                  className="bg-red-50 px-4 py-2 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
              <form
                onSubmit={submit}
                className="flex items-end gap-2 border-t border-[#E4E8DF] p-3"
              >
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) submit(e);
                  }}
                  rows={1}
                  maxLength={2000}
                  placeholder="Type your message (Enter to send, Shift+Enter for a new line)"
                  className="max-h-32 min-h-[42px] flex-1 resize-none rounded-xl border border-[#E4E8DF] px-3 py-2 text-sm outline-none focus:border-[#168568]"
                />
                <button
                  disabled={!draft.trim() || sending || !chat.connected}
                  aria-label="Send message"
                  className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#168568] text-white hover:bg-[#123C35] disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
