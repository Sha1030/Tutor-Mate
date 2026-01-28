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
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup } from 'firebase/firestore';
import { Loader2, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useState, useMemo } from 'react';

export default function AdminCoursesPage() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  const usersCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: allUsers, isLoading: isLoadingUsers } =
    useCollection(usersCollection);

  const coursesCollectionGroup = useMemoFirebase(
    () => (firestore ? collectionGroup(firestore, 'courses') : null),
    [firestore]
  );
  const { data: allCourses, isLoading: isLoadingCourses } = useCollection(
    coursesCollectionGroup
  );

  const userMap = useMemo(() => {
    if (!allUsers) return new Map();
    return new Map(allUsers.map((user) => [user.id, user]));
  }, [allUsers]);

  const filteredCourses = useMemo(() => {
    if (!allCourses) return [];
    if (!searchTerm) return allCourses;

    return allCourses.filter((course) => {
      const user = userMap.get(course.userId);
      if (!user) return false;
      const userName = user.name || '';
      const userEmail = user.email || '';
      return (
        userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        userEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [allCourses, searchTerm, userMap]);

  const isLoading = isLoadingCourses || isLoadingUsers;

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
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user name or email..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Course Title</TableHead>
                <TableHead>Modules</TableHead>
                <TableHead>Enrolled Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  </TableCell>
                </TableRow>
              ) : filteredCourses && filteredCourses.length > 0 ? (
                filteredCourses.map((course) => {
                  const isCompleted =
                    course.modules && course.progress >= course.modules.length;
                  const user = userMap.get(course.userId);
                  return (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="font-medium">{user?.name || 'N/A'}</div>
                        <div className="text-sm text-muted-foreground">
                          {user?.email}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {course.courseTitle}
                      </TableCell>
                      <TableCell>{course.modules?.length ?? 0}</TableCell>
                      <TableCell>
                        {course.enrolledDate
                          ? format(new Date(course.enrolledDate), 'PPP')
                          : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={isCompleted ? 'default' : 'secondary'}
                        >
                          {isCompleted ? 'Completed' : 'In Progress'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-8"
                  >
                    No courses found for the current search.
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
