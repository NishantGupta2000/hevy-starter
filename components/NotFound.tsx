import Link from "next/link";

export const NotFound = () => (
  <main className="space-y-4 px-4 py-24 text-center">
    <h1 className="text-xl font-semibold">Workout not found</h1>
    <Link href="/" className="text-accent">Back to Home</Link>
  </main>
);
