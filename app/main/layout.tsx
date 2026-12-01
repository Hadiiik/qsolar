// app/main/layout.tsx
import BottomNav from "@/components/layout/BottomNav";
import BottomBounce from "@/components/ui/BottomBounce";
import PullToRefresh from "@/components/ui/PullToRefresh";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PullToRefresh threshold={100} maxPull={200}>
        <BottomBounce maxBounce={120}>
          <main
            className="min-h-dvh"
            style={{
              paddingBottom: "calc(var(--nav-height) + var(--safe-bottom))",
            }}
          >
            {children}
          </main>
        </BottomBounce>
      </PullToRefresh>
      <BottomNav />
    </>
  );
}
