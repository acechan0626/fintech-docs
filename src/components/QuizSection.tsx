"use client";

import {
  readQuizAnswers,
  writeQuizAnswers,
  type QuizAnswerRecord,
} from "@/lib/storage";
import type { Quiz } from "@/types/docs";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface QuizSectionProps {
  lessonId: string;
  quizzes: Quiz[];
}

export function QuizSection({ lessonId, quizzes }: QuizSectionProps) {
  const [answers, setAnswers] = useState<QuizAnswerRecord>({});

  useEffect(() => {
    setAnswers(readQuizAnswers(lessonId));
  }, [lessonId]);

  if (quizzes.length === 0) return null;

  const answeredCount = Object.keys(answers).filter((id) =>
    quizzes.some((q) => q.id === id)
  ).length;
  const correctCount = quizzes.reduce(
    (acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0),
    0
  );

  const selectOption = (quizId: string, optionIndex: number) => {
    const next = { ...answers, [quizId]: optionIndex };
    setAnswers(next);
    writeQuizAnswers(lessonId, next);
  };

  const resetAll = () => {
    setAnswers({});
    writeQuizAnswers(lessonId, {});
  };

  return (
    <section className="mt-14 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              隨堂測驗
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              作答紀錄會自動儲存在你的瀏覽器中（免登入）
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            答對 {correctCount} / {quizzes.length}（已作答 {answeredCount} 題）
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重做
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {quizzes.map((quiz, qIdx) => {
          const selected = answers[quiz.id];
          const hasAnswered = selected !== undefined;
          const isCorrect = selected === quiz.correct_index;

          return (
            <div
              key={quiz.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/70"
            >
              <p className="mb-4 font-medium text-slate-900 dark:text-slate-100">
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {qIdx + 1}
                </span>
                {quiz.question}
              </p>

              <div className="space-y-2">
                {quiz.options.map((opt, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isRightOption = optIdx === quiz.correct_index;

                  let style =
                    "border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-emerald-600/60";
                  if (hasAnswered) {
                    if (isRightOption) {
                      style =
                        "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-200";
                    } else if (isSelected && !isRightOption) {
                      style =
                        "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500/70 dark:bg-rose-950/40 dark:text-rose-200";
                    } else {
                      style =
                        "border-slate-200/70 opacity-60 dark:border-slate-800/70";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => selectOption(quiz.id, optIdx)}
                      className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition ${style}`}
                    >
                      <span>
                        <span className="mr-2 font-mono text-xs opacity-70">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </span>
                      {hasAnswered && isRightOption && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                      {hasAnswered && isSelected && !isRightOption && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && quiz.explanation && (
                <div
                  className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
                  }`}
                >
                  <span className="font-semibold">
                    {isCorrect ? "答對了！" : "解析："}
                  </span>{" "}
                  {quiz.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
