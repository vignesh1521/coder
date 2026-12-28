"use client";

import type { User } from "firebase/auth";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SignedIn } from "@/components/auth";
import { CodeWindow, topicColor, TopicTile } from "@/components/topic";
import { loadAllProgress } from "@/lib/progress";
import { findQuestion, questions, topics } from "@/lib/questions";

type Entry = Awaited<ReturnType<typeof loadAllProgress>>[number];

export default function HomePage() {
  return <SignedIn>{(user) => <Home key={user.uid} user={user} />}</SignedIn>;
}

function Home({ user }: { user: User }) {
  const [progress, setProgress] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    loadAllProgress(user.uid).then(
      (entries) => current && setProgress(entries),
      () => current && setFailed(true),
    );
    return () => { current = false; };
  }, [user.uid]);

  if (!progress && !failed) return <p className="loading" role="status">Loading your progress…</p>;

  const status = new Map(progress?.map((p) => [p.id, p.status]));
  const isSolved = (q: { id: string }) => status.get(q.id) === "solved";
  const recent = (progress ?? []).flatMap((p) => {
    const question = findQuestion(p.id);
    return question ? [{ ...p, question }] : [];
  });
  const solved = questions.filter(isSolved).length;
  const next = questions.find((q) => !isSolved(q));
  const topic = picked ?? next?.topic ?? topics[0];
  const inTopic = questions.filter((q) => q.topic === topic);
  const name = user.displayName?.split(" ")[0];

  return (
    <main className="home">
      {failed && (
        <p className="message bad" role="alert">
          Your progress couldn&apos;t load. Check your connection and refresh the page.
        </p>
      )}

      <section className="hero">
        <div>
          <p>{name ? `Hi, ${name}. ` : ""}{!failed && `${solved} of ${questions.length} solved`}</p>
          {next ? (
            <>
              <h1>{next.title}</h1>
              <p className="prompt">{next.prompt}</p>
              <Link className="button" href={`/questions/${next.id}`}>
                {recent.length ? "Solve this next" : "Solve your first question"}
              </Link>
            </>
          ) : (
            <>
              <h1>You solved every question!</h1>
              <p className="prompt">Pick any topic below to practise it again.</p>
            </>
          )}
        </div>
        {next && <CodeWindow code={next.starter} />}
      </section>

      {!failed && (
        <section aria-labelledby="recent">
          <h2 id="recent">Your recent questions</h2>
          {recent.length === 0 ? (
            <p>Questions you open will show up here, so you can pick up where you left off.</p>
          ) : (
            <ul className="recent">
              {recent.slice(0, 6).map(({ id, question, status, updatedAt }) => (
                <li key={id}>
                  <Link href={`/questions/${id}`}>
                    <TopicTile topic={question.topic} />
                    <strong>{question.title}</strong>
                    <span>
                      {status === "solved" ? "Solved" : "Started"}{" "}
                      {updatedAt.toDate().toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="topics">
        <h2 id="topics">Topics</h2>
        <div className="topics">
          <div className="picker" role="group" aria-label="Choose a topic">
            {topics.map((t) => {
              const all = questions.filter((q) => q.topic === t);
              return (
                <button key={t} style={topicColor(t)} aria-pressed={t === topic} onClick={() => setPicked(t)}>
                  <TopicTile topic={t} />
                  <strong>{t}</strong>
                  <span>{all.filter(isSolved).length}/{all.length}</span>
                </button>
              );
            })}
          </div>
          <ol className="questions" style={topicColor(topic)} aria-label={`${topic} questions`}>
            {inTopic.map((q, i) => (
              <li key={q.id}>
                <Link href={`/questions/${q.id}`}>
                  <span className={`number ${status.get(q.id) ?? ""}`} aria-hidden="true">{isSolved(q) ? "✓" : i + 1}</span>
                  <span>
                    <strong>{q.title}</strong>
                    <span className="summary">{q.prompt}</span>
                  </span>
                  {status.has(q.id) && <em>{isSolved(q) ? "Solved" : "Started"}</em>}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
