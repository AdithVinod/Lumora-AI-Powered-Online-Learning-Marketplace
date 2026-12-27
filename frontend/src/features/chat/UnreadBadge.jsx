import { useChat } from "./ChatProvider";

// Small count bubble for the sidebar "Doubts" link; renders nothing at zero
export default function UnreadBadge() {
  const chat = useChat();
  if (!chat?.unreadTotal) return null;
  return (
    <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-[#D9A85B] px-1.5 text-xs font-bold text-[#123C35]">
      {chat.unreadTotal > 99 ? "99+" : chat.unreadTotal}
    </span>
  );
}
