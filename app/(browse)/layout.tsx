import ProfileGate from "@/components/ProfileGate";
import TopNav from "@/components/TopNav";

export default function BrowseLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopNav />
      <main className="pb-16">
        <ProfileGate>{children}</ProfileGate>
      </main>
    </>
  );
}
