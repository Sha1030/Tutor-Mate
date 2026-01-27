'use client';
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowRight, BookCopy, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function StudentDashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const enrolledCoursesCollection = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, 'users', user.uid, 'courses'),
            orderBy('enrolledDate', 'desc')
          )
        : null,
    [user, firestore]
  );

  const { data: enrolledCourses, isLoading } = useCollection(
    enrolledCoursesCollection
  );

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          My Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Continue your learning journey.
        </p>
      </header>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Enrolled Courses</CardTitle>
            <CardDescription>Your active and completed courses.</CardDescription>
          </CardHeader>
          <CardContent>
            {enrolledCourses && enrolledCourses.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {enrolledCourses.map((course) => {
                  const progressValue = course.modules
                    ? ((course.progress || 0) / course.modules.length) * 100
                    : 0;
                  const isCompleted = course.progress >= course.modules.length;

                  return (
                    <Card key={course.id} className="flex flex-col">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {course.courseTitle}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">
                          {course.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-sm text-muted-foreground">
                              Progress
                            </p>
                            <p className="text-sm font-medium">
                              {isCompleted
                                ? 'Completed!'
                                : `Module ${course.progress + 1} of ${
                                    course.modules.length
                                  }`}
                            </p>
                          </div>
                          <Progress value={progressValue} />
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button asChild className="w-full">
                          <Link href={`/student/courses/${course.id}`}>
                            {isCompleted
                              ? 'Review Course'
                              : 'Continue Learning'}{' '}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookCopy className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No Courses Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  You haven't enrolled in any courses.
                </p>
                <Button asChild className="mt-4">
                  <Link href="/student/courses">Generate a New Course</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
