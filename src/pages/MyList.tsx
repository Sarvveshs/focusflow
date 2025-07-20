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
    
    // Validate due date is not in the past
    if (taskForm.dueDate) {
      const selectedDate = new Date(taskForm.dueDate);
      const now = new Date();
      if (selectedDate < now) {
        toast.error("Due date cannot be in the past");
        return;
      }
    }
    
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
        toast.success("Task updated successfully!");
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
        toast.success("Task created successfully!");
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
      toast.error(editingTask ? "Failed to update task" : "Failed to create task");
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
      {/* Mobile-Optimized Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-gray-600"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link to="/dashboard" className="text-red-500 text-xl sm:text-2xl font-bold">
              PRODFLIX
            </Link>
            {/* Mobile Navigation - Hidden on small screens, shown as hamburger */}
            <nav className="hidden lg:flex space-x-6">
              <Link to="/dashboard" className="text-gray-200 hover:text-white transition-colors text-sm">
                Home
              </Link>
              <Link to="/my-list" className="bg-red-600 text-white px-3 py-2 rounded-md text-sm">
                My List
              </Link>
              <Link to="/focus-rooms" className="text-gray-200 hover:text-white transition-colors text-sm">
                Focus Rooms
              </Link>
              <Link to="/analytics" className="text-gray-200 hover:text-white transition-colors text-sm">
                Analytics
              </Link>
              <Link to="/settings" className="text-gray-200 hover:text-white transition-colors text-sm">
                Settings
              </Link>
            </nav>
          </div>
          <UserButton size={8} />
        </div>
      </motion.header>

      {/* Main Content - Mobile Optimized */}
      <main className="pt-16 sm:pt-20 px-4 sm:px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          {/* Header Section - Mobile Responsive */}
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-6 sm:mb-8">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2 text-white">My List</h1>
              <p className="text-gray-200 text-sm sm:text-base">Manage your tasks and boost productivity</p>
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
                <Button className="bg-red-600 hover:bg-red-700 w-full sm:w-auto text-white font-medium">
                  <Plus className="w-4 h-4 mr-2" />
                  New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[500px] max-h-[90vh] overflow-y-auto bg-gray-800 border-gray-600 text-white">
                <DialogHeader>
                  <DialogTitle className="text-white text-lg sm:text-xl font-bold">
                    {editingTask ? "Edit Task" : "Create New Task"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateTask} className="space-y-4 sm:space-y-6">
                  <div>
                    <Label htmlFor="title" className="text-white text-sm font-medium mb-2 block">Task Title *</Label>
                    <Input
                      id="title"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                      placeholder="Enter task title..."
                      required
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-white text-sm font-medium mb-2 block">Description</Label>
                    <Textarea
                      id="description"
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                      placeholder="Task description..."
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 min-h-[100px] text-base"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="priority" className="text-white text-sm font-medium mb-2 block">Priority</Label>
                      <Select value={taskForm.priority} onValueChange={(value: any) => setTaskForm({...taskForm, priority: value})}>
                        <SelectTrigger className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-500">
                          <SelectItem value="low" className="text-white hover:bg-gray-600 focus:bg-gray-600">Low</SelectItem>
                          <SelectItem value="medium" className="text-white hover:bg-gray-600 focus:bg-gray-600">Medium</SelectItem>
                          <SelectItem value="high" className="text-white hover:bg-gray-600 focus:bg-gray-600">High</SelectItem>
                          <SelectItem value="urgent" className="text-white hover:bg-gray-600 focus:bg-gray-600">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="estimatedTime" className="text-white text-sm font-medium mb-2 block">Time (minutes)</Label>
                      <Input
                        id="estimatedTime"
                        type="number"
                        value={taskForm.estimatedTime}
                        onChange={(e) => setTaskForm({...taskForm, estimatedTime: parseInt(e.target.value)})}
                        placeholder="25"
                        className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="tags" className="text-white text-sm font-medium mb-2 block">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={taskForm.tags}
                      onChange={(e) => setTaskForm({...taskForm, tags: e.target.value})}
                      placeholder="work, urgent, project"
                      className="bg-gray-700 border-gray-500 text-white placeholder-gray-300 focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dueDate" className="text-white text-sm font-medium mb-2 block">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="datetime-local"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({...taskForm, dueDate: e.target.value})}
                      min={new Date().toISOString().slice(0, 16)} // Prevent past dates
                      className="bg-gray-700 border-gray-500 text-white focus:border-red-500 focus:ring-red-500 text-base h-12"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateModalOpen(false)}
                      className="w-full sm:w-auto border-gray-500 text-white hover:bg-gray-700 h-12"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white h-12 font-medium"
                    >
                      {editingTask ? "Update Task" : "Create Task"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Filters - Mobile Optimized */}
          <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-200" />
              <span className="text-sm text-gray-200 font-medium">Filter:</span>
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32 sm:w-36 bg-gray-800 border-gray-600 text-white text-sm h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                <SelectItem value="all" className="text-white hover:bg-gray-700">All Status</SelectItem>
                <SelectItem value="todo" className="text-white hover:bg-gray-700">To Do</SelectItem>
                <SelectItem value="in_progress" className="text-white hover:bg-gray-700">In Progress</SelectItem>
                <SelectItem value="completed" className="text-white hover:bg-gray-700">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-32 sm:w-36 bg-gray-800 border-gray-600 text-white text-sm h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                <SelectItem value="all" className="text-white hover:bg-gray-700">All Priority</SelectItem>
                <SelectItem value="urgent" className="text-white hover:bg-gray-700">Urgent</SelectItem>
                <SelectItem value="high" className="text-white hover:bg-gray-700">High</SelectItem>
                <SelectItem value="medium" className="text-white hover:bg-gray-700">Medium</SelectItem>
                <SelectItem value="low" className="text-white hover:bg-gray-700">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tasks Grid - Mobile Responsive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {tasks?.map((task) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="bg-gray-800 rounded-lg border border-gray-600 hover:border-gray-500 transition-all"
              >
                <Card className="bg-transparent border-none">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold mb-2 text-white text-base sm:text-lg truncate">
                          {task.title}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                          <Badge variant="outline" className="text-xs border-gray-500 text-gray-200 bg-gray-700">
                            {task.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-gray-500 text-gray-200 bg-gray-700">
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTogglePin(task._id, task.isPinned || false)}
                        className="flex-shrink-0 ml-2 h-10 w-10"
                      >
                        <Star className={`w-4 h-4 ${task.isPinned ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                      </Button>
                    </div>

                    {task.description && (
                      <p className="text-gray-200 text-sm sm:text-base mb-4 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-300 mb-4">
                      {task.estimatedTime && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{task.estimatedTime}m</span>
                        </div>
                      )}
                      
                      {task.dueDate && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span className="truncate text-xs sm:text-sm">{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {task.tags && task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {task.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-gray-700 text-gray-200 border-gray-600">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 2 && (
                          <Badge variant="secondary" className="text-xs bg-gray-700 text-gray-200 border-gray-600">
                            +{task.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Mobile-Optimized Action Buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleGetAISuggestion(task)}
                          disabled={loadingSuggestions[task._id]}
                          className="h-10 w-10"
                        >
                          {loadingSuggestions[task._id] ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Brain className="w-4 h-4 text-blue-400" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleComplete(task._id, task.status)}
                          className="h-10 w-10"
                        >
                          <CheckCircle className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-400' : 'text-gray-300'}`} />
                        </Button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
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
                          className="h-10 w-10"
                        >
                          <Edit className="w-4 h-4 text-gray-300" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTask(task._id)}
                          className="h-10 w-10 text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {aiSuggestions[task._id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 p-3 bg-blue-900/30 rounded-lg border border-blue-700/50"
                      >
                        <div className="flex items-start space-x-2">
                          <Brain className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-blue-300 mb-1">
                              AI Suggestion
                            </p>
                            <p className="text-sm text-blue-200">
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

          {/* Empty State - Mobile Optimized */}
          {(!tasks || tasks.length === 0) && (
            <div className="text-center py-12 sm:py-20">
              <h3 className="text-xl sm:text-2xl font-semibold mb-3 text-white">No tasks yet</h3>
              <p className="text-gray-200 mb-6 text-base sm:text-lg">Create your first task to get started!</p>
              <Button 
                className="bg-red-600 hover:bg-red-700 w-full sm:w-auto h-12 text-base font-medium"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="w-5 h-5 mr-2" />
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