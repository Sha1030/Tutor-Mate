'use client';
import { useParams } from 'next/navigation';
import {
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
  updateDocumentNonBlocking,
} from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, ArrowRight, CheckCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function CourseViewerPage() {
  const params = useParams();
  const courseId = params.courseId as string;

  const { user } = useUser();
  const firestore = useFirestore();

  const courseDocRef = useMemoFirebase(
    () =>
      user && courseId
        ? doc(firestore, 'users', user.uid, 'courses', courseId)
        : null,
    [user, firestore, courseId]
  );

  const { data: course, isLoading } = useDoc(courseDocRef);

  const handleFinishModule = () => {
    if (!courseDocRef || course === null || course.progress >= course.modules.length) return;

    const newProgress = course.progress + 1;
    updateDocumentNonBlocking(courseDocRef, { progress: newProgress });
  };

  if (isLoading || !course) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentModuleIndex = course.progress;
  const isCompleted = currentModuleIndex >= course.modules.length;
  const currentModule = !isCompleted
    ? course.modules[currentModuleIndex]
    : null;
    
  const isQuiz =
    !isCompleted &&
    currentModule &&
    currentModule.questions &&
    currentModule.questions.length > 0;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          {course.courseTitle}
        </h1>
        <p className="text-muted-foreground">{course.description}</p>
      </header>

      <Card>
        {!isCompleted && currentModule ? (
          <>
            <CardHeader>
              <CardTitle>{`Module ${currentModuleIndex + 1}: ${
                currentModule.moduleTitle
              }`}</CardTitle>
              <CardDescription>{currentModule.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2 text-foreground">
                Topics Covered:
              </h3>
              <div className="flex flex-wrap gap-2">
                {currentModule.topics.map(
                  (topic: string, topicIndex: number) => (
                    <Badge key={topicIndex} variant="secondary">
                      {topic}
                    </Badge>
                  )
                )}
              </div>
              <div className="mt-6 prose max-w-none text-foreground/90">
                {currentModule.content.split('\n').filter(p => p.length > 0).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              </div>
              {isQuiz && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-4 text-foreground">
                    Quiz Questions
                  </h3>
                  <ul className="list-decimal list-inside space-y-2">
                    {currentModule.questions.map((question: string, qIndex: number) => (
                        <li key={qIndex}>{question}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={handleFinishModule}>
                {isQuiz ? 'Finish Quiz' : 'Finish Module'}{' '}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="text-green-500 h-8 w-8" />
                Course Complete!
              </CardTitle>
              <CardDescription>
                Congratulations on finishing this course.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>
                You have completed all modules. Next step would be to take a quiz
                to test your knowledge.
              </p>
            </CardContent>
            <CardFooter>
              <Button asChild>
                <Link href="/student/dashboard">Back to Dashboard</Link>
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
