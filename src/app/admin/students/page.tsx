'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup } from 'firebase/firestore';
import { useMemo } from 'react';
import { Loader2 } from 'lucide-react';

const StudentRow = ({
  student,
  stats,
}: {
  student: any;
  stats: { generated: number; completed: number };
}) => {
  return (
    <TableRow>
      <TableCell className="font-medium">{student.name || 'N/A'}</TableCell>
      <TableCell>{student.email}</TableCell>
      <TableCell>{stats.generated}</TableCell>
      <TableCell>{stats.completed}</TableCell>
    </TableRow>
  );
};

export default function StudentProgressPage() {
  const firestore = useFirestore();

  const studentsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );

  const coursesCollectionGroup = useMemoFirebase(
    () => (firestore ? collectionGroup(firestore, 'courses') : null),
    [firestore]
  );

  const { data: students, isLoading: isLoadingStudents } =
    useCollection(studentsCollection);
  const { data: allCourses, isLoading: isLoadingCourses } = useCollection(
    coursesCollectionGroup
  );

  const studentStats = useMemo(() => {
    if (!allCourses) return new Map();

    return allCourses.reduce((acc, course) => {
      const studentId = course.userId;
      if (!acc.has(studentId)) {
        acc.set(studentId, { generated: 0, completed: 0 });
      }
      const currentStats = acc.get(studentId)!;
      currentStats.generated += 1;
      if (course.modules && course.progress >= course.modules.length) {
        currentStats.completed += 1;
      }
      acc.set(studentId, currentStats);
      return acc;
    }, new Map());
  }, [allCourses]);

  const isLoading = isLoadingStudents || isLoadingCourses;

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
          <CardDescription>
            A list of all students in the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Courses Generated</TableHead>
                <TableHead>Courses Completed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  </TableCell>
                </TableRow>
              ) : students && students.length > 0 ? (
                students.map(student => {
                  const stats = studentStats.get(student.id) || {
                    generated: 0,
                    completed: 0,
                  };
                  return (
                    <StudentRow
                      key={student.id}
                      student={student}
                      stats={stats}
                    />
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground py-8"
                  >
                    No students found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
