import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen w-full bg-[#09090B] text-[#FAFAFA]">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1180px] pt-12 lg:pt-0">{children}</div>
      </main>
    </div>
  );
}
