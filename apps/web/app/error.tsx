"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="error-page">
      <p className="eyebrow">SIGNAL INTERRUPTED</p>
      <h1>Let’s re-establish contact.</h1>
      <p>Your saved flight remains on this device.</p>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
