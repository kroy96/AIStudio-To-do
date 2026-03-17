/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Check, Circle, Star, RotateCcw, Trash, ArrowDown, Minus } from 'lucide-react';

type Priority = 'high' | 'normal' | 'low';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  timestamp: number;
}

type ViewMode = 'active' | 'bin';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [bin, setBin] = useState<Task[]>([]);
  const [input, setInput] = useState('');
  const [view, setView] = useState<ViewMode>('active');

  const addTask = () => {
    if (!input.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      text: input,
      completed: false,
      priority: 'normal',
      timestamp: Date.now(),
    };
    setTasks([newTask, ...tasks]);
    setInput('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const setPriority = (id: string, level: Priority) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, priority: t.priority === level ? 'normal' : level } : t));
  };

  const moveToBin = (id: string) => {
    const taskToMove = tasks.find(t => t.id === id);
    if (taskToMove) {
      setBin([taskToMove, ...bin]);
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const restoreFromBin = (id: string) => {
    const taskToRestore = bin.find(t => t.id === id);
    if (taskToRestore) {
      setTasks([taskToRestore, ...tasks]);
      setBin(bin.filter(t => t.id !== id));
    }
  };

  const permanentDelete = (id: string) => {
    setBin(bin.filter(t => t.id !== id));
  };

  const clearBin = () => {
    setBin([]);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityMap = { high: 0, normal: 1, low: 2 };
    if (priorityMap[a.priority] !== priorityMap[b.priority]) {
      return priorityMap[a.priority] - priorityMap[b.priority];
    }
    return b.timestamp - a.timestamp;
  });

  return (
    <div className="min-h-screen p-6 md:p-12 flex flex-col items-center bg-[#f8f9fa]">
      <header className="mb-12 w-full max-w-xl flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-1">
            Archive
          </h1>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">
            Neural_Task_Manager // v0.3
          </p>
        </div>
        <div className="flex bg-gray-200/50 p-1 rounded-xl">
          <button 
            onClick={() => setView('active')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${view === 'active' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
          >
            Active
          </button>
          <button 
            onClick={() => setView('bin')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${view === 'bin' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
          >
            Bin ({bin.length})
          </button>
        </div>
      </header>

      <main className="w-full max-w-xl">
        {view === 'active' && (
          <div className="flex gap-3 mb-10">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Add a new directive..."
              className="clean-input flex-grow"
            />
            <button onClick={addTask} className="clean-button flex items-center gap-2">
              <Plus size={20} />
              Add
            </button>
          </div>
        )}

        {view === 'bin' && bin.length > 0 && (
          <div className="flex justify-end mb-6">
            <button 
              onClick={clearBin}
              className="text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-600 flex items-center gap-2"
            >
              <Trash size={14} />
              Clear Bin
            </button>
          </div>
        )}

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {(view === 'active' ? sortedTasks : bin).map((task) => (
              <motion.div
                key={task.id}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className={`clean-card p-5 flex items-center justify-between group transition-all duration-300 ${
                  view === 'active' ? (
                    task.priority === 'high' ? 'border-yellow-200 bg-yellow-50/30' :
                    task.priority === 'low' ? 'opacity-60 bg-gray-50/50' : ''
                  ) : ''
                }`}
              >
                <div className="flex items-center gap-4 flex-grow">
                  {view === 'active' && (
                    <div className={`checkbox-round cursor-pointer ${task.completed ? 'active' : ''}`} onClick={() => toggleTask(task.id)}>
                      {task.completed ? (
                        <Check size={14} className="text-white" />
                      ) : (
                        <Circle size={14} className="text-transparent group-hover:text-gray-200" />
                      )}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className={`text-lg transition-all duration-300 ${task.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {task.text}
                    </span>
                    {view === 'active' && task.priority !== 'normal' && (
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${task.priority === 'high' ? 'text-yellow-600' : 'text-gray-400'}`}>
                        {task.priority === 'high' ? 'High_Priority' : 'Low_Priority'}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  {view === 'active' ? (
                    <>
                      <button
                        onClick={() => setPriority(task.id, 'high')}
                        className={`p-2 transition-colors ${task.priority === 'high' ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'}`}
                        title="Prioritize"
                      >
                        <Star size={18} fill={task.priority === 'high' ? "currentColor" : "none"} />
                      </button>
                      <button
                        onClick={() => setPriority(task.id, 'low')}
                        className={`p-2 transition-colors ${task.priority === 'low' ? 'text-gray-600' : 'text-gray-300 hover:text-gray-600'}`}
                        title="Deprioritize"
                      >
                        <ArrowDown size={18} className={task.priority === 'low' ? 'text-gray-800' : ''} />
                      </button>
                      <button
                        onClick={() => moveToBin(task.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-2"
                        title="Move to Bin"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => restoreFromBin(task.id)}
                        className="text-gray-300 hover:text-green-500 transition-colors p-2"
                        title="Restore"
                      >
                        <RotateCcw size={18} />
                      </button>
                      <button
                        onClick={() => permanentDelete(task.id)}
                        className="text-gray-300 hover:text-red-600 transition-colors p-2"
                        title="Delete Permanently"
                      >
                        <Trash size={18} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {(view === 'active' ? tasks : bin).length === 0 && (
            <div className="text-center py-20 opacity-20">
              <p className="text-lg font-medium">{view === 'active' ? 'NO_DIRECTIVES_FOUND' : 'BIN_EMPTY'}</p>
              <p className="text-xs uppercase tracking-widest mt-2">{view === 'active' ? 'Archive is currently empty' : 'No deleted tasks'}</p>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-auto pt-12 text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em]">
        Biological_Comfort_Protocol // Active
      </footer>
    </div>
  );
}

