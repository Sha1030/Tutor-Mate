'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  generateCourse,
  GenerateCourseOutput,
} from '@/ai/flows/generate-course-flow';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useUser, useFirestore, addDocumentNonBlocking, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

const formSchema = z.object({
  title: z.string().min(5, {
    message: 'Please provide a course title of at least 5 characters.',
  }),
});

export default function StudentCoursesPage() {
  const [course, setCourse] = useState<GenerateCourseOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const enrolledCoursesCollection = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'courses') : null),
    [user, firestore]
  );
  const { data: enrolledCourses } = useCollection(enrolledCoursesCollection);
  
  const isEnrolled = course && enrolledCourses?.some(c => c.courseTitle === course.courseTitle);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setCourse(null);
    try {
      const result = await generateCourse(values);
      setCourse(result);
    } catch (error) {
      console.error('Failed to generate course:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description:
          'There was an error generating your course. Please try again.',
      });
    }
    setIsLoading(false);
  }

  const handleEnroll = async () => {
    if (!user || !firestore || !course) return;
    setIsEnrolling(true);

    const coursesCollection = collection(firestore, 'users', user.uid, 'courses');

    try {
      addDocumentNonBlocking(coursesCollection, {
        ...course,
        userId: user.uid,
        enrolledDate: new Date().toISOString(),
        progress: 0, // Start at module 0
      });

      toast({
        title: 'Enrolled!',
        description: `You have been enrolled in ${course.courseTitle}.`,
      });
      setDialogOpen(false);
    } catch (error) {
      console.error('Failed to enroll in course:', error);
      toast({
        variant: 'destructive',
        title: 'Enrollment Failed',
        description: 'There was an error enrolling you in the course. Please try again.',
      });
    } finally {
      setIsEnrolling(false);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Course Generator
        </h1>
        <p className="text-muted-foreground">
          Let our AI build a custom course for you on any topic.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Generate a New Course</CardTitle>
          <CardDescription>
            Enter a topic you want to learn about, and we'll create a structured
            course outline for you.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Introduction to Rocket Science"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Course
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
        <Card className="mt-8">
          <CardContent className="pt-6 text-center">
            <div className="flex justify-center items-center flex-col gap-4">
              <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              <p className="text-muted-foreground">
                Building your custom course...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {course && !isLoading && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              {course.courseTitle}
            </CardTitle>
            <CardDescription>
              Your custom course has been generated. Click below to see the
              details.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>View Details</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">
                    {course.courseTitle}
                  </DialogTitle>
                  <DialogDescription>{course.description}</DialogDescription>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto p-1 -mx-1 pr-3">
                  <h3 className="text-lg font-semibold mb-2 px-1">
                    Course Modules
                  </h3>
                  <Accordion type="single" collapsible className="w-full">
                    {course.modules.map((module, index) => (
                      <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>
                          <span className="text-left font-semibold">{`Module ${
                            index + 1
                          }: ${module.moduleTitle}`}</span>
                        </AccordionTrigger>
                        <AccordionContent className="prose prose-sm max-w-none text-muted-foreground space-y-4">
                          <p>{module.summary}</p>
                          <div>
                              <h4 className="font-medium mb-2 text-foreground">
                                  Content:
                              </h4>
                              <div className="space-y-2">
                              {module.content.split('\n').map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                              </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2 text-foreground">
                              Topics:
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {module.topics.map((topic, topicIndex) => (
                                <Badge key={topicIndex} variant="secondary">
                                  {topic}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          {module.questions && module.questions.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2 text-foreground">
                                Quiz Questions:
                              </h4>
                              <ul className="list-disc pl-5 space-y-2">
                                {module.questions.map((q, i) => <li key={i}>{q}</li>)}
                              </ul>
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
                <DialogFooter>
                  <Button onClick={handleEnroll} disabled={isEnrolling || !!isEnrolled}>
                    {isEnrolling ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : isEnrolled ? (
                      'Already Enrolled'
                    ) : (
                      'Enroll Now'
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
