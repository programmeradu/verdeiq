"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/app/AppHeader";
import { useSession } from "@/lib/auth-client";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Clock,
  Play,
  FileText,
  Video,
  ClipboardCheck
} from "lucide-react";
import { toast } from "sonner";

interface Lesson {
  id: number;
  moduleId: number;
  order: number;
  title: string;
  contentType: string;
  contentJson: string;
  videoUrl: string | null;
  estimatedMinutes: number;
  completion: {
    completedAt: string;
    timeSpent: number;
    score: number;
  } | null;
}

interface ContentData {
  text?: string;
  videoUrl?: string;
  imageUrl?: string;
  questions?: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
  exercises?: Array<{
    title: string;
    description: string;
    tasks: string[];
  }>;
}

export default function LessonViewerPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [contentData, setContentData] = useState<ContentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);
  const [startTime] = useState(Date.now());
  
  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/auth");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user?.id && lessonId) {
      loadLesson();
    }
  }, [session?.user?.id, lessonId]);

  const loadLesson = async () => {
    if (!session?.user?.id) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem("bearer_token");
      const response = await fetch(
        `/api/learn/lessons/${lessonId}?userId=${session.user.id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setLesson(data);
        
        if (data.contentJson) {
          try {
            // Try to parse as JSON first
            let parsed = typeof data.contentJson === 'string' 
              ? JSON.parse(data.contentJson) 
              : data.contentJson;
            
            // Ensure it's a proper ContentData object
            if (typeof parsed === 'string') {
              // If still a string after parsing, wrap it
              parsed = { text: parsed };
            }
            
            setContentData(parsed);
          } catch (e) {
            console.error("Failed to parse content JSON:", e);
            // If parsing fails, treat as plain text
            const contentStr = typeof data.contentJson === 'string' 
              ? data.contentJson 
              : JSON.stringify(data.contentJson);
            setContentData({ text: contentStr });
          }
        }
      } else {
        toast.error("Failed to load lesson");
        router.push(`/app/learn/${courseId}`);
      }
    } catch (error) {
      console.error("Failed to load lesson:", error);
      toast.error("Failed to load lesson");
    } finally {
      setIsLoading(false);
    }
  };

  const completeLesson = async (score?: number) => {
    if (!session?.user?.id || !lesson || lesson.completion) return;

    setIsCompleting(true);
    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      const token = localStorage.getItem("bearer_token");
      
      const response = await fetch(`/api/learn/lessons/${lessonId}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId: session.user.id,
          timeSpent,
          score: score ?? null,
          passed: score !== undefined ? score >= 70 : null
        })
      });

      if (response.ok) {
        toast.success("Lesson completed!");
        
        // Reload lesson to get completion data
        await loadLesson();
      } else {
        const data = await response.json();
        if (data.code === "ALREADY_COMPLETED") {
          toast.info("You've already completed this lesson");
        } else {
          toast.error(data.error || "Failed to complete lesson");
        }
      }
    } catch (error) {
      console.error("Failed to complete lesson:", error);
      toast.error("Failed to complete lesson");
    } finally {
      setIsCompleting(false);
    }
  };

  const submitQuiz = () => {
    if (!contentData?.questions) return;

    let correct = 0;
    contentData.questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctAnswer) {
        correct++;
      }
    });

    const score = Math.round((correct / contentData.questions.length) * 100);
    setQuizScore(score);
    setShowResults(true);
    
    completeLesson(score);
  };

  const getContentIcon = (contentType: string) => {
    switch (contentType) {
      case "video":
        return <Video className="w-5 h-5" />;
      case "quiz":
        return <ClipboardCheck className="w-5 h-5" />;
      case "text":
        return <FileText className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  if (isPending || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!session?.user || !lesson || !contentData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto mb-8">
        <button
          onClick={() => router.push(`/app/learn/${courseId}`)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-all mb-8 group px-3 py-1.5 rounded-lg hover:bg-muted/50 w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Course
        </button>

        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/5 border border-primary/10 ring-1 ring-white/20">
            {getContentIcon(lesson.contentType)}
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20 shadow-sm">
                {lesson.contentType}
              </span>
              {lesson.completion && (
                <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold uppercase tracking-wider border border-green-500/20 shadow-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground px-2 py-1 rounded-full bg-muted/50 border border-border/50">
                <Clock className="w-3.5 h-3.5" />
                <span>{lesson.estimatedMinutes} min read</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight leading-tight">
              {lesson.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="glass-strong rounded-3xl p-8 md:p-12 shadow-premium relative overflow-hidden">
          {/* Decorative background gradient */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          
          {/* Text Content */}
          {lesson.contentType === "text" && contentData.text && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-muted-foreground prose-p:leading-relaxed prose-strong:text-foreground prose-strong:font-semibold prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:shadow-lg prose-img:border prose-img:border-border/50 prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic"
            >
              <div dangerouslySetInnerHTML={{ __html: contentData.text }} />
            </motion.div>
          )}

          {/* Video Content */}
          {lesson.contentType === "video" && (lesson.videoUrl || contentData.videoUrl) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="relative aspect-video bg-black/90 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <video
                  src={lesson.videoUrl || contentData.videoUrl}
                  controls
                  className="w-full h-full"
                />
              </div>
              {contentData.text && (
                <div className="prose prose-lg max-w-none dark:prose-invert prose-p:text-muted-foreground prose-headings:text-foreground">
                  <div dangerouslySetInnerHTML={{ __html: contentData.text }} />
                </div>
              )}
            </motion.div>
          )}

          {/* Quiz Content */}
          {lesson.contentType === "quiz" && contentData.questions && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {!showResults ? (
                <>
                  {contentData.questions.map((question, qIndex) => (
                    <div key={qIndex} className="p-3.5 bg-muted/30 rounded-lg">
                      <p className="font-semibold text-sm mb-2.5">
                        {qIndex + 1}. {question.question}
                      </p>
                      <div className="space-y-1.5">
                        {question.options.map((option, oIndex) => (
                          <button
                            key={oIndex}
                            onClick={() =>
                              setSelectedAnswers(prev => ({ ...prev, [qIndex]: oIndex }))
                            }
                            className={`w-full text-left p-2.5 rounded-lg border transition-all text-sm ${
                              selectedAnswers[qIndex] === oIndex
                                ? "border-primary bg-primary/10"
                                : "border-border hover:border-primary/50"
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={submitQuiz}
                    disabled={
                      Object.keys(selectedAnswers).length < contentData.questions.length ||
                      isCompleting
                    }
                    className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isCompleting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Quiz"
                    )}
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  {/* Results Summary */}
                  <div className="text-center p-5 bg-primary/10 rounded-lg">
                    <h3 className="text-xl font-bold mb-1.5">
                      Your Score: {quizScore}%
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {quizScore >= 70 ? "Congratulations! You passed!" : "Keep learning and try again!"}
                    </p>
                  </div>

                  {/* Question Review */}
                  {contentData.questions.map((question, qIndex) => {
                    const isCorrect = selectedAnswers[qIndex] === question.correctAnswer;
                    return (
                      <div
                        key={qIndex}
                        className={`p-3.5 rounded-lg border-2 ${
                          isCorrect ? "border-green-500 bg-green-500/5" : "border-red-500 bg-red-500/5"
                        }`}
                      >
                        <p className="font-semibold text-sm mb-2">
                          {qIndex + 1}. {question.question}
                        </p>
                        <div className="space-y-1.5 mb-2.5">
                          {question.options.map((option, oIndex) => {
                            const isSelected = selectedAnswers[qIndex] === oIndex;
                            const isCorrectOption = oIndex === question.correctAnswer;
                            
                            return (
                              <div
                                key={oIndex}
                                className={`p-2 rounded border text-sm ${
                                  isCorrectOption
                                    ? "border-green-500 bg-green-500/10"
                                    : isSelected
                                    ? "border-red-500 bg-red-500/10"
                                    : "border-border"
                                }`}
                              >
                                {option}
                                {isCorrectOption && (
                                  <span className="ml-2 text-xs text-green-500 font-medium">
                                    ✓ Correct
                                  </span>
                                )}
                                {isSelected && !isCorrectOption && (
                                  <span className="ml-2 text-xs text-red-500 font-medium">
                                    ✗ Your answer
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {question.explanation && (
                          <p className="text-xs text-muted-foreground italic">
                            💡 {question.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Exercise Content */}
          {lesson.contentType === "exercise" && contentData.exercises && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {contentData.exercises.map((exercise, index) => (
                <div key={index} className="p-3.5 bg-muted/30 rounded-lg">
                  <h3 className="font-bold text-base mb-1.5">{exercise.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {exercise.description}
                  </p>
                  <div className="space-y-1.5">
                    {exercise.tasks.map((task, tIndex) => (
                      <div key={tIndex} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-xs">{task}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {/* Complete Lesson Button */}
          {!lesson.completion && lesson.contentType !== "quiz" && !isCompleting && (
            <button
              onClick={() => completeLesson()}
              disabled={isCompleting}
              className="w-full mt-6 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Mark as Complete
            </button>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-border/50 relative">
            <button
              onClick={() => router.push(`/app/learn/${courseId}`)}
              className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-muted/80 rounded-xl transition-all text-sm font-medium group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Back to Course
            </button>
            
            {lesson.completion && (
              <button
                onClick={() => router.push(`/app/learn/${courseId}`)}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all text-sm font-medium shadow-lg shadow-primary/20 group"
              >
                Next Lesson
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}