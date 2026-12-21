import { useCallback, useEffect, useState } from "react";
import { CloudUpload, FileText, Trash2 } from "lucide-react";
import * as api from "./mediaApi";

const MB = 1024 * 1024;
const RULES = {
  video: { max: 100, accept: "video/mp4,video/quicktime,video/webm" },
  pdf: { max: 10, accept: "application/pdf" },
};

function Picker({ kind, label, disabled, onPick }) {
  return (
    <label
      className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-[#DCEBE3] bg-white p-5 text-center hover:border-[#168568] focus-within:border-[#168568] ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <CloudUpload className="text-[#168568]" />
      <span className="text-sm font-bold text-[#123C35]">{label}</span>
      <span className="text-xs text-[#71817A]">Max {RULES[kind].max} MB</span>
      <input
        type="file"
        accept={RULES[kind].accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          onPick(kind, e.target.files[0]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export default function LessonMedia({ lessonId, onChanged, onBusy }) {
  const [media, setMedia] = useState(null);
  const [progress, setProgress] = useState(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setMedia(await api.fetchLessonMedia(lessonId));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load files");
    }
  }, [lessonId]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs an upload or delete, then refreshes this panel and the lesson list
  const run = async (action) => {
    setWorking(true);
    onBusy(true);
    setError("");
    try {
      await action();
      await load();
      onChanged();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setProgress(null);
      setWorking(false);
      onBusy(false);
    }
  };

  const upload = (kind, file) => {
    if (!file) return;
    if (file.size > RULES[kind].max * MB) {
      setError(`Choose a file under ${RULES[kind].max} MB`);
      return;
    }
    run(() => {
      setProgress(0);
      return api.uploadLessonFile(lessonId, kind, file, setProgress);
    });
  };

  const remove = (action) => {
    if (window.confirm("Remove this file?")) run(action);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#203A34]">Lesson video</p>
        {media?.video && (
          <>
            <video
              src={media.video.url}
              controls
              className="aspect-video w-full rounded-2xl bg-black"
            />
            <button
              type="button"
              disabled={working}
              onClick={() => remove(() => api.removeVideo(lessonId))}
              className="text-sm font-semibold text-red-600"
            >
              Remove video
            </button>
          </>
        )}
        <Picker
          kind="video"
          label={media?.video ? "Replace video" : "Upload video"}
          disabled={working || !media}
          onPick={upload}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-[#203A34]">PDF resources</p>
        {media?.resources.map((r) => (
          <div
            key={r._id}
            className="flex items-center gap-3 rounded-xl border border-[#E4E8DF] bg-white p-3"
          >
            <FileText size={18} className="text-[#168568]" />
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
            >
              {r.name}
            </a>
            <button
              type="button"
              disabled={working}
              aria-label={`Remove ${r.name}`}
              onClick={() => remove(() => api.removeResource(lessonId, r._id))}
              className="text-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <Picker
          kind="pdf"
          label="Upload PDF"
          disabled={working || !media}
          onPick={upload}
        />
      </div>

      {progress !== null && (
        <div role="status" className="space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-[#DCEBE3]">
            <div
              className="h-full bg-[#168568]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-[#71817A]">
            {progress < 100 ? `Uploading ${progress}%` : "Processing…"}
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
