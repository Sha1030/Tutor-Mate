import { StudentSidebar } from "@/components/layout/student-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <StudentSidebar />
      <SidebarInset>
        <div className="min-h-screen w-full">
            {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
