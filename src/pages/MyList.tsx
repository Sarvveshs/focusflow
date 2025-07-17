import { Protected } from "@/lib/protected-page";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { 
  Play, 
  Plus, 
  Search, 
  Filter, 
  Star, 
  CheckCircle, 
  Edit, 
  Trash2,
  Clock,
  Target,
  Users,
  Settings,
  Calendar,
  Brain,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@/components/auth/UserButton";
import { useState } from "react";
import { Link } from "react-router";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";

function MyListContent() {
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, string>>({});
  const [loadingSuggestions, setLoadingSuggestions] = useState<Record<string, boolean>>({});

  // Form state
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
    estimatedTime: 25,
    tags: "",
    dueDate: ""
  });

  const tasks = useQuery(api.tasks.getUserTasks, {
    status: filterStatus === "all" ? undefined : filterStatus as any,
    priority: filterPriority === "all" ? undefined : filterPriority as any
  });

  const createTask = useMutation(api.tasks.createTask);
  const updateTask = useMutation(api.tasks.updateTask);
  const deleteTask = useMutation(api.tasks.deleteTask);
  const generateSuggestion = useAction(api.ai.generateTaskSuggestion);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTask) {
        // Update existing task
        await updateTask({
          taskId: editingTask._id,
          title: taskForm.title,
          description: taskForm.description || undefined,
          priority: taskForm.priority,
          estimatedTime: taskForm.estimatedTime || undefined,
          tags: taskForm.tags ? taskForm.tags.split(",").map(t => t.trim()) : undefined,
          dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).getTime() : undefined
        });
        toast("Task updated successfully!");
      } else {
        // Create new task
        await createTask({
          title: taskForm.title,
          description: taskForm.description || undefined,
          priority: taskForm.priority,
          estimatedTime: taskForm.estimatedTime || undefined,
          tags: taskForm.tags ? taskForm.tags.split(",").map(t => t.trim()) : undefined,
          dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).getTime() : undefined
        });
        toast("Task created successfully!");
      }
      
      setTaskForm({
        title: "",
        description: "",
        priority: "medium",
        estimatedTime: 25,
        tags: "",
        dueDate: ""
      });
      setEditingTask(null);
      setIsCreateModalOpen(false);
    } catch (error) {
      toast(editingTask ? "Failed to update task" : "Failed to create task");
    }
  };

  const handleDeleteTask = (taskId: Id<"tasks">) => {
    deleteTask({ taskId });
    toast.success("Task deleted successfully");
  };

  const handleToggleComplete = (taskId: Id<"tasks">, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "todo" : "completed";
    updateTask({ 
      taskId, 
      status: newStatus as any
    });
    toast.success(`Task marked as ${newStatus === "completed" ? "completed" : "incomplete"}`);
  };

  const handleTogglePin = (taskId: Id<"tasks">, isPinned: boolean) => {
    updateTask({ taskId, isPinned: !isPinned });
    toast.success(`Task ${!isPinned ? "pinned" : "unpinned"}`);
  };

  const handleCompleteTask = async (taskId: Id<"tasks">) => {
    try {
      await updateTask({ 
        taskId, 
        status: "completed" as any
      });
      toast("Task completed! 🎉");
    } catch (error) {
      toast("Failed to complete task");
    }
  };

  const handleGetAISuggestion = async (task: any) => {
    setLoadingSuggestions(prev => ({ ...prev, [task._id]: true }));
    
    try {
      const result = await generateSuggestion({
        taskTitle: task.title,
        description: task.description,
        priority: task.priority,
        estimatedTime: task.estimatedTime,
        category: task.tags?.[0] || "general",
      });
      
      setAiSuggestions(prev => ({ ...prev, [task._id]: result.suggestion }));
      toast.success("AI suggestion generated!");
    } catch (error) {
      toast.error("Failed to generate AI suggestion");
    } finally {
      setLoadingSuggestions(prev => ({ ...prev, [task._id]: false }));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "text-green-400";
      case "in_progress": return "text-blue-400";
      case "todo": return "text-gray-400";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Netflix-style Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-red-600 text-2xl font-bold">
              PRODFLIX
            </Link>
            <nav className="hidden md:flex space-x-6">
              <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">
                Home
              </Link>
              <Link to="/my-list" className="bg-red-600 text-white px-3 py-2 rounded-md">
                My List
              </Link>
              <Link to="/focus-rooms" className="text-gray-400 hover:text-white transition-colors">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-gray-400 hover:text-white transition-colors">
                Analytics
              </Link>
              <Link to="/settings" className="text-gray-400 hover:text-white transition-colors">
                Settings
              </Link>
            </nav>
          </div>
          <UserButton />
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-20 px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">My List</h1>
              <p className="text-gray-400">Manage your tasks and boost productivity</p>
            </div>
            
            <Dialog open={isCreateModalOpen} onOpenChange={(open) => {
              setIsCreateModalOpen(open);
              if (!open) {
                setEditingTask(null);
                setTaskForm({
                  title: "",
                  description: "",
                  priority: "medium",
                  estimatedTime: 25,
                  tags: "",
                  dueDate: ""
                });
              }
            }}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700 mt-4 md:mt-0">
                  <Plus className="w-4 h-4 mr-2" />
                  New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800">
                <DialogHeader>
                  <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Task Title *</Label>
                    <Input
                      id="title"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                      placeholder="Enter task title..."
                      required
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                      placeholder="Task description..."
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={taskForm.priority} onValueChange={(value: any) => setTaskForm({...taskForm, priority: value})}>
                        <SelectTrigger className="bg-gray-800 border-gray-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="estimatedTime">Time (minutes)</Label>
                      <Input
                        id="estimatedTime"
                        type="number"
                        value={taskForm.estimatedTime}
                        onChange={(e) => setTaskForm({...taskForm, estimatedTime: parseInt(e.target.value)})}
                        placeholder="25"
                        className="bg-gray-800 border-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={taskForm.tags}
                      onChange={(e) => setTaskForm({...taskForm, tags: e.target.value})}
                      placeholder="work, urgent, project"
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="datetime-local"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({...taskForm, dueDate: e.target.value})}
                      className="bg-gray-800 border-gray-700"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-red-600 hover:bg-red-700">
                      {editingTask ? "Update Task" : "Create Task"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span className="text-sm">Filter:</span>
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tasks Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks?.map((task) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="bg-gray-900 rounded-lg border border-gray-800 hover:border-gray-700 transition-all"
              >
                <Card className="bg-transparent border-none">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className={`font-semibold mb-1 ${getStatusColor(task.status)}`}>
                          {task.title}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`}></div>
                          <Badge variant="outline" className="text-xs">
                            {task.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePin(task._id, task.isPinned || false)}
                      >
                        <Star className={`w-4 h-4 ${task.isPinned ? 'text-yellow-500 fill-current' : 'text-gray-400'}`} />
                      </Button>
                    </div>

                    {task.description && (
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      {task.estimatedTime && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{task.estimatedTime}m</span>
                        </div>
                      )}
                      
                      {task.dueDate && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {task.tags && task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {task.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant={
                            task.priority === "urgent" ? "destructive" :
                            task.priority === "high" ? "default" :
                            task.priority === "medium" ? "secondary" : "outline"
                          }
                        >
                          {task.priority}
                        </Badge>
                        {task.estimatedTime && (
                          <span className="text-sm text-gray-500">
                            {task.estimatedTime}m
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleGetAISuggestion(task)}
                          disabled={loadingSuggestions[task._id]}
                        >
                          {loadingSuggestions[task._id] ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Brain className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleTogglePin(task._id, task.isPinned || false)}
                        >
                          <Star className={`w-4 h-4 ${task.isPinned ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleComplete(task._id, task.status)}
                        >
                          <CheckCircle className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : ''}`} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingTask(task);
                            setTaskForm({
                              title: task.title,
                              description: task.description || "",
                              priority: task.priority,
                              estimatedTime: task.estimatedTime || 25,
                              tags: task.tags?.join(', ') || "",
                              dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : ""
                            });
                            setIsCreateModalOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTask(task._id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {aiSuggestions[task._id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                      >
                        <div className="flex items-start space-x-2">
                          <Brain className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                              AI Suggestion
                            </p>
                            <p className="text-sm text-blue-600 dark:text-blue-400">
                              {aiSuggestions[task._id]}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {(!tasks || tasks.length === 0) && (
            <div className="text-center py-20">
              <h3 className="text-xl font-semibold mb-2">No tasks yet</h3>
              <p className="text-gray-400 mb-6">Create your first task to get started!</p>
              <Button 
                className="bg-red-600 hover:bg-red-700"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Task
              </Button>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

export default function MyList() {
  return (
    <Protected>
      <MyListContent />
    </Protected>
  );
}