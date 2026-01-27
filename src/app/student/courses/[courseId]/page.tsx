'use client';
import { useParams } from 'next/navigation';
import {
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
} from '@/firebase';
import {
  doc,
  updateDoc,
  addDoc,
  collection,
} from 'firebase/firestore';
import { Loader2, ArrowRight, CheckCircle, Percent } from 'lucide-react';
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
import { useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

type QuizResult = {
  score: number;
  correct: number;
  total: number;
};

export default function CourseViewerPage() {
  const params = useParams();
  const courseId = params.courseId as string;

  const { user } = useUser();
  const firestore = useFirestore();

  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const courseDocRef = useMemoFirebase(
    () =>
      user && courseId
        ? doc(firestore, 'users', user.uid, 'courses', courseId)
        : null,
    [user, firestore, courseId]
  );

  const { data: course, isLoading } = useDoc(courseDocRef);

  const currentModuleIndex = course?.progress || 0;
  const isCompleted = course ? currentModuleIndex >= course.modules.length : false;
  const currentModule =
    !isCompleted && course ? course.modules[currentModuleIndex] : null;

  const isQuiz =
    currentModule &&
    currentModule.questions &&
    currentModule.questions.length > 0;
  const hasStructuredQuestions =
    isQuiz && typeof currentModule.questions[0] === 'object';

  const handleContinue = () => {
    if (
      !courseDocRef ||
      course === null ||
      course.progress >= course.modules.length
    )
      return;

    const newProgress = course.progress + 1;
    updateDoc(courseDocRef, { progress: newProgress });
  };
  
  const handleAnswerChange = (questionIndex: number, optionIndex: number) => {
    setUserAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = async () => {
    if (!user || !firestore || !currentModule?.questions || !hasStructuredQuestions) return;

    setQuizSubmitting(true);
    const startTime = new Date();
    const tutoringSessionsCollection = collection(
      firestore,
      'users',
      user.uid,
      'tutoringSessions'
    );
    const sessionDocRef = await addDoc(tutoringSessionsCollection, {
      studentId: user.uid,
      courseId: courseId,
      sessionType: 'quiz',
      startTime: startTime.toISOString(),
    });

    const questionResponsesCollection = collection(
      sessionDocRef,
      'questionResponses'
    );
    let correctAnswers = 0;

    for (let i = 0; i < currentModule.questions.length; i++) {
      const question = currentModule.questions[i];
      if (typeof question === 'string') continue;

      const userAnswerIndex = userAnswers[i];
      const isCorrect = userAnswerIndex === question.correctAnswerIndex;
      if (isCorrect) {
        correctAnswers++;
      }

      await addDoc(questionResponsesCollection, {
        studentId: user.uid,
        tutoringSessionId: sessionDocRef.id,
        contentId: `${courseId}/${currentModuleIndex}/${i}`,
        selectedAnswer: question.options[userAnswerIndex],
        isCorrect: isCorrect,
        responseTime: 0, // placeholder
      });
    }

    const score = Math.round((correctAnswers / currentModule.questions.length) * 100);

    await updateDoc(sessionDocRef, {
      endTime: new Date().toISOString(),
      score: score,
    });
    
    setQuizResult({ score, correct: correctAnswers, total: currentModule.questions.length });
    setQuizSubmitting(false);
  };
  
  const handleFinishQuiz = () => {
     if (!courseDocRef || course === null) return;
     const newProgress = course.progress + 1;
     updateDoc(courseDocRef, { progress: newProgress });
  }

  if (isLoading || !course) {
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
              {quizResult ? (
                 <div className="text-center p-8">
                    <h2 className="text-2xl font-bold mb-4">Quiz Complete!</h2>
                    <div className="flex items-center justify-center gap-4 mb-2">
                        <Percent className="h-10 w-10 text-primary" />
                        <p className="text-5xl font-bold text-primary">{quizResult.score}%</p>
                    </div>
                    <p className="text-muted-foreground mb-6">You answered {quizResult.correct} out of {quizResult.total} questions correctly.</p>
                 </div>
              ) : isQuiz ? (
                <>
                  <div className="prose max-w-none text-foreground/90">
                    {currentModule.content
                      .split('\n')
                      .filter((p) => p.length > 0)
                      .map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                  </div>
                  {hasStructuredQuestions ? (
                     <form className="mt-6 space-y-8">
                        {currentModule.questions.map((q, qIndex) => (
                           typeof q === 'object' && (
                            <div key={qIndex}>
                                <p className="font-semibold mb-2">{qIndex + 1}. {q.question}</p>
                                <RadioGroup onValueChange={(value) => handleAnswerChange(qIndex, parseInt(value, 10))} value={userAnswers[qIndex]?.toString()}>
                                    {q.options.map((option, oIndex) => (
                                        <div key={oIndex} className="flex items-center space-x-2">
                                            <RadioGroupItem value={oIndex.toString()} id={`q${qIndex}-o${oIndex}`} />
                                            <Label htmlFor={`q${qIndex}-o${oIndex}`}>{option}</Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>
                           )
                        ))}
                     </form>
                  ) : (
                    <div className="mt-6">
                      <h3 className="font-semibold mb-4 text-foreground">
                        Quiz Questions
                      </h3>
                      <ul className="list-decimal list-inside space-y-2">
                        {currentModule.questions.map(
                          (question: any, qIndex: number) => (
                            <li key={qIndex}>{question}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <>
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
                    {currentModule.content
                      .split('\n')
                      .filter((p) => p.length > 0)
                      .map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter>
            {quizResult ? (
                 <Button onClick={handleFinishQuiz}>
                    Finish Quiz <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            ) : isQuiz ? (
                <Button onClick={handleSubmitQuiz} disabled={quizSubmitting || Object.keys(userAnswers).length !== currentModule.questions.length}>
                    {quizSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : 'Submit Quiz'}
                </Button>
            ) : (
                 <Button onClick={handleContinue}>
                    Finish Module <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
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
                You have completed all modules. You can review the course anytime or head back to your dashboard.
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
