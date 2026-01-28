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
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminCoursesPage() {
  const firestore = useFirestore();

  const coursesCollectionGroup = useMemoFirebase(
    () => (firestore ? collectionGroup(firestore, 'courses') : null),
    [firestore]
  );
  const { data: allCourses, isLoading } = useCollection(
    coursesCollectionGroup
  );

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          All Courses
        </h1>
        <p className="text-muted-foreground">
          Browse all courses students have enrolled in across the platform.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Enrolled Courses</CardTitle>
          <CardDescription>
            A list of all courses students are taking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Title</TableHead>
                <TableHead>Modules</TableHead>
                <TableHead>Enrolled Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  </TableCell>
                </TableRow>
              ) : allCourses && allCourses.length > 0 ? (
                allCourses.map((course) => {
                  const isCompleted = course.modules && course.progress >= course.modules.length;
                  return (
                    <TableRow key={course.id}>
                      <TableCell className="font-medium">
                        {course.courseTitle}
                      </TableCell>
                      <TableCell>{course.modules?.length ?? 0}</TableCell>
                      <TableCell>
                        {course.enrolledDate ? format(new Date(course.enrolledDate), 'PPP') : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={isCompleted ? 'default' : 'secondary'}>
                          {isCompleted ? 'Completed' : 'In Progress'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No courses found.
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
