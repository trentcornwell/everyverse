import TopNav from "./TopNav";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen min-h-dvh flex-col">
      <TopNav />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
