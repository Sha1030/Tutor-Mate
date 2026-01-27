import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const mockStudents = [
  { id: "S001", name: "Alex Johnson", email: "alex.j@example.com", course: "Algebra II", progress: 75, status: "Active", lastActive: "2 hours ago", avatarId: "student-avatar-1" },
  { id: "S002", name: "Jordan Lee", email: "jordan.l@example.com", course: "Biology", progress: 45, status: "Active", lastActive: "1 day ago", avatarId: "student-avatar-2" },
  { id: "S003", name: "Casey Smith", email: "casey.s@example.com", course: "Physics", progress: 92, status: "Completed", lastActive: "3 days ago", avatarId: "student-avatar-3" },
  { id: "S004", name: "Taylor Brown", email: "taylor.b@example.com", course: "Algebra II", progress: 20, status: "Inactive", lastActive: "2 weeks ago", avatarId: "student-avatar-4" },
];

export default function StudentProgressPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Progress
        </h1>
        <p className="text-muted-foreground">
          Monitor student performance and engagement.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
          <CardDescription>A list of all students in the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="hidden md:table-cell">Enrolled Course</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden lg:table-cell">Last Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockStudents.map((student) => {
                const avatar = PlaceHolderImages.find(p => p.id === student.avatarId);
                return (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={avatar?.imageUrl} alt={student.name} data-ai-hint={avatar?.imageHint} />
                          <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="font-medium">
                          <p>{student.name}</p>
                          <p className="text-sm text-muted-foreground md:hidden">{student.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{student.course}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={student.progress} className="w-24"/>
                        <span className="text-sm text-muted-foreground">{student.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                        <Badge variant={student.status === 'Active' ? 'default' : student.status === 'Completed' ? 'secondary': 'outline'} className={student.status === 'Active' ? 'bg-green-500/80 hover:bg-green-500/90 text-white' : ''}>{student.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{student.lastActive}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
