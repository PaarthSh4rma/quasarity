import Link from "next/link";
export default function NotFound() {
  return (
    <main className="error-page">
      <p className="eyebrow">OUTSIDE THE FLIGHT PLAN</p>
      <h1>Uncharted coordinates.</h1>
      <Link href="/">Return to Launch Control →</Link>
    </main>
  );
}
