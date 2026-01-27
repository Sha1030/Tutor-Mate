'use client'
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { collection } from "firebase/firestore";

export default function StudentProgressPage() {
  const firestore = useFirestore();
  const studentsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "users") : null),
    [firestore]
  );
  const { data: students, isLoading } = useCollection(studentsCollection);

  // This is a placeholder for actual progress calculation
  const getStudentProgress = (studentId: string) => {
    return Math.floor(Math.random() * 101);
  };
  const getStudentStatus = (lastActive: string | undefined) => {
    if (!lastActive) return "Inactive";

    try {
      const lastActiveDate = new Date(lastActive);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      if (lastActiveDate > thirtyDaysAgo) {
        return "Active";
      }
    } catch(e) {
      // Invalid date format
    }
    
    return "Inactive";
  };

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
          {isLoading ? <p>Loading students...</p> : (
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
                {students?.map((student) => {
                  const avatar = PlaceHolderImages.find(p => p.id.includes('student-avatar'));
                  const progress = getStudentProgress(student.id);
                  const status = getStudentStatus(student.lastActive);
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={avatar?.imageUrl} alt={student['name']} data-ai-hint={avatar?.imageHint} />
                            <AvatarFallback>{student.email?.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="font-medium">
                            <p>{student.name || 'N/A'}</p>
                            <p className="text-sm text-muted-foreground md:hidden">{student.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{student.course || 'Not Enrolled'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={progress} className="w-24"/>
                          <span className="text-sm text-muted-foreground">{progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                          <Badge variant={status === 'Active' ? 'default' : 'outline'} className={status === 'Active' ? 'bg-green-500/80 hover:bg-green-500/90 text-white' : ''}>{status}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{student.lastActive ? new Date(student.lastActive).toLocaleDateString() : 'N/A'}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
    