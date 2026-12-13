import Link from "next/link";
import Wordmark from "@/components/Wordmark";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Wordmark className="h-10" />
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-mist">There is nothing showing at this address.</p>
      <Link href="/" className="btn-primary">Back to Home</Link>
    </main>
  );
}
