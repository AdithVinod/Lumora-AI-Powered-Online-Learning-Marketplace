import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lock, XCircle } from "lucide-react";
import { fetchQuiz, submitQuiz } from "./quizApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const when = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function QuizPage() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (notice = "") => {
    try {
      const d = await fetchQuiz(courseId);
      setData(d);
      setAnswers(d.quiz ? Array(d.quiz.questions.length).fill(-1) : []);
      setResult(null);
      setError(notice);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load the quiz");
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link to={`/student/learn/${courseId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]">
      <ArrowLeft size={16} /> Back to course
    </Link>
  );

  if (!data) {
    return (
      <div className="space-y-4">
        {back}
        <div className={`${card} p-10 text-center text-[#71817A]`}>{error || "Loading…"}</div>
      </div>
    );
  }

  const { quiz, best, attempts } = data;

  if (!quiz) {
    return (
      <div className="space-y-4">
        {back}
        <div className={`${card} p-10 text-center text-[#71817A]`}>This course does not have a quiz yet.</div>
      </div>
    );
  }

  if (quiz.locked) {
    return (
      <div className="space-y-4">
        {back}
        <div className={`${card} space-y-2 p-10 text-center`}>
          <Lock className="mx-auto text-[#B8C4BC]" />
          <p className="font-display text-xl font-bold text-[#123C35]">{quiz.title} is locked</p>
          <p className="text-[#71817A]">
            Finish every lesson to unlock this {quiz.questionCount}-question quiz. You need {quiz.passPercent}% to pass.
          </p>
        </div>
      </div>
    );
  }

  const answered = answers.filter((a) => a !== -1).length;

  const submit = async () => {
    const skipped = answers.length - answered;
    if (skipped && !window.confirm(`You have ${skipped} unanswered question(s). Submit anyway?`)) return;
    setSubmitting(true);
    setError("");
    try {
      setResult(await submitQuiz(courseId, { answers, version: quiz.version }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const message = err.response?.data?.message || "Could not submit the quiz";
      if (err.response?.status === 409) await load(message);
      else setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="space-y-5">
        {back}
        <div className={`${card} space-y-2 p-8 text-center`}>
          <p className={`font-display text-6xl font-bold ${result.passed ? "text-[#168568]" : "text-[#B4532A]"}`}>
            {result.percent}%
          </p>
          <p className="font-display text-2xl font-bold text-[#123C35]">
            {result.passed ? "You passed! 🎉" : "Not quite there yet"}
          </p>
          <p className="text-[#71817A]">
            {result.score} of {result.total} correct · pass mark {result.passPercent}%
          </p>
          <button
            onClick={() => load()}
            className="mt-3 rounded-xl bg-[#123C35] px-5 py-2.5 font-semibold text-white hover:bg-[#168568]"
          >
            Retake quiz
          </button>
        </div>

        <ol className="space-y-3">
          {result.review.map((r, i) => (
            <li key={i} className={`${card} space-y-2 p-5`}>
              <p className="flex items-start gap-2 font-bold">
                {r.correct ? (
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#168568]" />
                ) : (
                  <XCircle size={20} className="mt-0.5 shrink-0 text-red-500" />
                )}
                <span>{i + 1}. {r.question}</span>
              </p>
              <ul className="space-y-1 pl-7 text-sm">
                {r.options.map((o, j) => (
                  <li
                    key={j}
                    className={
                      j === r.correctIndex
                        ? "font-semibold text-[#168568]"
                        : j === r.chosen
                          ? "text-red-600 line-through"
                          : "text-[#71817A]"
                    }
                  >
                    {o}
                    {j === r.correctIndex && " ✓"}
                    {j === r.chosen && j !== r.correctIndex && " (your answer)"}
                  </li>
                ))}
                {r.chosen === -1 && <li className="text-[#71817A]">You skipped this question.</li>}
              </ul>
              {r.explanation && <p className="rounded-xl bg-[#E5F3EC] px-4 py-2 text-sm text-[#123C35]">{r.explanation}</p>}
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {back}
      <div className={`${card} space-y-1 p-5`}>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">{quiz.title}</h1>
        <p className="text-sm text-[#71817A]">
          {quiz.questionCount} questions · pass mark {quiz.passPercent}% · retake as often as you like
        </p>
        {best && (
          <p className="text-sm font-semibold text-[#123C35]">
            Your best score: {best.percent}% {best.passed && "· Passed ✓"}
          </p>
        )}
        {attempts.length > 0 && (
          <p className="text-xs text-[#71817A]">
            Recent: {attempts.map((a) => `${a.percent}% (${when(a.createdAt)})`).join(" · ")}
          </p>
        )}
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <ol className="space-y-3">
        {quiz.questions.map((q, i) => (
          <li key={q._id} className={`${card} space-y-3 p-5`}>
            <p className="font-bold">{i + 1}. {q.text}</p>
            <div className="space-y-2" role="radiogroup" aria-label={`Question ${i + 1}`}>
              {q.options.map((o, j) => (
                <label
                  key={j}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm ${
                    answers[i] === j ? "border-[#168568] bg-[#E5F3EC] font-semibold" : "border-[#E4E8DF] hover:bg-[#F8F7F0]"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${i}`}
                    checked={answers[i] === j}
                    onChange={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                    className="h-4 w-4 accent-[#168568]"
                  />
                  {o}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-between">
        <span className="text-sm text-[#71817A]">{answered} of {quiz.questionCount} answered</span>
        <button
          onClick={submit}
          disabled={submitting}
          className="rounded-xl bg-[#168568] px-6 py-2.5 font-semibold text-white hover:bg-[#123C35] disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit quiz"}
        </button>
      </div>
    </div>
  );
}