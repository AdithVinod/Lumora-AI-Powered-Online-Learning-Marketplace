import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import { deleteQuiz, fetchQuiz, saveQuiz } from "./quizApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const input =
  "w-full rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

const blankQuestion = () => ({
  text: "",
  options: ["", ""],
  correctIndex: 0,
  explanation: "",
});

export default function TutorQuiz() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [exists, setExists] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [title, setTitle] = useState("Final quiz");
  const [passPercent, setPassPercent] = useState(60);
  const [published, setPublished] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchQuiz(courseId)
      .then((d) => {
        setCourse(d.course);
        setAttempts(d.attempts);
        if (d.quiz) {
          setExists(true);
          setTitle(d.quiz.title);
          setPassPercent(d.quiz.passPercent);
          setPublished(d.quiz.published);
          setQuestions(
            d.quiz.questions.map((q) => ({
              text: q.text,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation || "",
            })),
          );
        } else {
          setQuestions([blankQuestion()]);
        }
        setLoaded(true);
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load the quiz"),
      );
  }, [courseId]);

  const patch = (i, change) =>
    setQuestions((qs) =>
      qs.map((q, idx) => (idx === i ? { ...q, ...change } : q)),
    );
  const setOption = (i, j, value) =>
    patch(i, {
      options: questions[i].options.map((o, k) => (k === j ? value : o)),
    });
  const addOption = (i) => patch(i, { options: [...questions[i].options, ""] });
  const removeOption = (i, j) => {
    const q = questions[i];
    let correctIndex = q.correctIndex;
    if (j === correctIndex) correctIndex = 0;
    else if (j < correctIndex) correctIndex -= 1;
    patch(i, { options: q.options.filter((_, k) => k !== j), correctIndex });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveQuiz(courseId, {
        title,
        passPercent: Number(passPercent),
        published,
        questions,
      });
      setExists(true);
      setNotice(
        published
          ? "Quiz saved and visible to students."
          : "Quiz saved as a draft.",
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the quiz");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const warn = attempts
      ? `Delete this quiz and its ${attempts} student attempt(s)? This cannot be undone.`
      : "Delete this quiz? This cannot be undone.";
    if (!window.confirm(warn)) return;
    try {
      await deleteQuiz(courseId);
      setExists(false);
      setAttempts(0);
      setTitle("Final quiz");
      setPassPercent(60);
      setPublished(false);
      setQuestions([blankQuestion()]);
      setNotice("Quiz deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the quiz");
    }
  };

  if (!loaded) {
    return (
      <div className={`${card} p-10 text-center text-[#71817A]`}>
        {error || "Loading…"}
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <Link
        to="/tutor/courses"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]"
      >
        <ArrowLeft size={16} /> My Courses
      </Link>
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Course quiz
        </h1>
        <p className="text-[#71817A]">
          {course.title} · students unlock it after finishing every lesson.
          {attempts > 0 && ` ${attempts} attempt(s) so far.`}
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl bg-[#E5F3EC] px-4 py-3 text-sm text-[#123C35]"
        >
          {notice}
        </p>
      )}

      <div
        className={`${card} grid gap-4 p-5 sm:grid-cols-[1fr_160px_auto] sm:items-end`}
      >
        <label className="space-y-1 text-sm font-semibold">
          Quiz title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            className={`${input} font-normal`}
          />
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Pass mark (%)
          <input
            type="number"
            min={1}
            max={100}
            value={passPercent}
            onChange={(e) => setPassPercent(e.target.value)}
            className={`${input} font-normal`}
          />
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 accent-[#168568]"
          />
          Published
        </label>
      </div>

      {questions.map((q, i) => (
        <div key={i} className={`${card} space-y-3 p-5`}>
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-bold text-[#123C35]">
              Question {i + 1}
            </p>
            <button
              type="button"
              onClick={() => setQuestions((qs) => qs.filter((_, k) => k !== i))}
              aria-label={`Remove question ${i + 1}`}
              className="text-[#71817A] hover:text-red-600"
            >
              <Trash2 size={18} />
            </button>
          </div>
          <textarea
            value={q.text}
            onChange={(e) => patch(i, { text: e.target.value })}
            maxLength={500}
            rows={2}
            placeholder="Write the question"
            className={input}
          />
          <div className="space-y-2">
            {q.options.map((o, j) => (
              <div key={j} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${i}`}
                  checked={q.correctIndex === j}
                  onChange={() => patch(i, { correctIndex: j })}
                  aria-label={`Mark option ${j + 1} as correct`}
                  className="h-4 w-4 accent-[#168568]"
                />
                <input
                  value={o}
                  onChange={(e) => setOption(i, j, e.target.value)}
                  maxLength={200}
                  placeholder={`Option ${j + 1}`}
                  className={input}
                />
                {q.options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i, j)}
                    aria-label={`Remove option ${j + 1}`}
                    className="text-[#71817A] hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <div className="flex items-center justify-between text-xs text-[#71817A]">
              <span>The selected circle marks the correct answer.</span>
              {q.options.length < 6 && (
                <button
                  type="button"
                  onClick={() => addOption(i)}
                  className="font-semibold text-[#168568]"
                >
                  + Add option
                </button>
              )}
            </div>
          </div>
          <input
            value={q.explanation}
            onChange={(e) => patch(i, { explanation: e.target.value })}
            maxLength={500}
            placeholder="Explanation shown after the quiz (optional)"
            className={input}
          />
        </div>
      ))}

      {questions.length < 30 && (
        <button
          type="button"
          onClick={() => setQuestions((qs) => [...qs, blankQuestion()])}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#B8D8CB] py-4 font-semibold text-[#168568] hover:bg-[#E5F3EC]"
        >
          <Plus size={18} /> Add question
        </button>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          disabled={saving}
          className="rounded-xl bg-[#168568] px-6 py-2.5 font-semibold text-white hover:bg-[#123C35] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save quiz"}
        </button>
        {exists && (
          <button
            type="button"
            onClick={remove}
            className="rounded-xl border border-red-200 px-4 py-2.5 font-semibold text-red-600 hover:bg-red-50"
          >
            Delete quiz
          </button>
        )}
        <span className="text-sm text-[#71817A]">
          {questions.length}/30 questions
        </span>
      </div>
    </form>
  );
}
