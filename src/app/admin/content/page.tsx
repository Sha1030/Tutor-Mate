'use client';

import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
  useCollection,
  useFirestore,
  useMemoFirebase,
} from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { collection, doc } from 'firebase/firestore';
import { useState } from 'react';

export default function ContentManagementPage() {
  const firestore = useFirestore();
  const contentCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'content') : null),
    [firestore]
  );
  const { data: videos, isLoading: videosLoading } = useCollection(
    contentCollection
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [editingVideo, setEditingVideo] = useState<any>(null);

  const handleAddVideo = () => {
    if (!newVideoTitle || !newVideoUrl || !contentCollection) return;
    addDocumentNonBlocking(contentCollection, {
      contentType: 'video',
      contentData: newVideoUrl,
      title: newVideoTitle,
      date: new Date().toISOString(),
    });
    setNewVideoTitle('');
    setNewVideoUrl('');
    setDialogOpen(false);
  };

  const handleEditVideo = () => {
    if (!editingVideo || !firestore) return;
    const docRef = doc(firestore, 'content', editingVideo.id);
    updateDocumentNonBlocking(docRef, {
      title: editingVideo.title,
      contentData: editingVideo.contentData,
    });
    setEditDialogOpen(false);
    setEditingVideo(null);
  };

  const handleDeleteVideo = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'content', id);
    deleteDocumentNonBlocking(docRef);
  };
  
  const openEditDialog = (video: any) => {
    setEditingVideo(video);
    setEditDialogOpen(true);
  }

  const mockQuizzes = [
    {
      id: 1,
      title: 'Algebra Basics Quiz',
      subject: 'Mathematics',
      questions: 10,
    },
    {
      id: 2,
      title: 'Biology Chapter 1',
      subject: 'Biology',
      questions: 15,
    },
  ];

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Content Management
        </h1>
        <p className="text-muted-foreground">
          Manage video lectures, quizzes, and other learning materials.
        </p>
      </header>

      <Tabs defaultValue="videos">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="videos">Video Lectures</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
        </TabsList>
        <TabsContent value="videos">
          <Card>
            <CardHeader>
              <CardTitle>Video Lectures</CardTitle>
              <CardDescription>
                Add, edit, or remove video lectures.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-right mb-4">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add New Video
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Video</DialogTitle>
                      <DialogDescription>
                        Upload a new video lecture for your students.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">
                          Title
                        </Label>
                        <Input
                          id="title"
                          value={newVideoTitle}
                          onChange={(e) => setNewVideoTitle(e.target.value)}
                          placeholder="e.g., Introduction to Algebra"
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="url" className="text-right">
                          Video URL
                        </Label>
                        <Input
                          id="url"
                          value={newVideoUrl}
                          onChange={(e) => setNewVideoUrl(e.target.value)}
                          placeholder="https://youtube.com/watch?v=..."
                          className="col-span-3"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleAddVideo} type="submit">Save Video</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              {videosLoading ? (
                <p>Loading videos...</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Date Added</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {videos?.map((video) => (
                      <TableRow key={video.id}>
                        <TableCell className="font-medium">
                          {video['title'] || 'No Title'}
                        </TableCell>
                        <TableCell>
                          {video['date']
                            ? new Date(video['date']).toLocaleDateString()
                            : 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={() =>
                                  openEditDialog(video)
                                }
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteVideo(video.id)}
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
                 <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Video</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="title" className="text-right">
                          Title
                        </Label>
                        <Input
                          id="title"
                          value={editingVideo?.title || ''}
                          onChange={(e) => setEditingVideo({...editingVideo, title: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="url" className="text-right">
                          Video URL
                        </Label>
                        <Input
                          id="url"
                          value={editingVideo?.contentData || ''}
                          onChange={(e) => setEditingVideo({...editingVideo, contentData: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleEditVideo} type="submit">Save Changes</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quizzes">
          <Card>
            <CardHeader>
              <CardTitle>Quizzes</CardTitle>
              <CardDescription>
                Create, edit, or remove quizzes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-right mb-4">
                <Button disabled>
                  <PlusCircle className="mr-2 h-4 w-4" /> Create New Quiz
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockQuizzes.map((quiz) => (
                    <TableRow key={quiz.id}>
                      <TableCell className="font-medium">{quiz.title}</TableCell>
                      <TableCell>{quiz.subject}</TableCell>
                      <TableCell>{quiz.questions}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem disabled>Edit</DropdownMenuItem>
                            <DropdownMenuItem disabled>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
