import { createContext, useContext, useState, useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import { doc, getDoc, setDoc } from "firebase/firestore"
import { db } from "../firebase"

const GameContext = createContext()
export const useGame = () => useContext(GameContext)

export const GameProvider = ({ children, user }) => {
  const userId = user?.uid

  const [authRequired, setAuthRequired] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)



  /* DATE & TIME MANAGEMENT (Hoisted to top to avoid ReferenceErrors) */
  const getTodayString = () => {
    const d = new Date()
    const offset = d.getTimezoneOffset()
    const localDate = new Date(d.getTime() - (offset * 60 * 1000))
    return localDate.toISOString().split('T')[0]
  }

  const [today, setToday] = useState(getTodayString())
  const [tasks, setTasks] = useState([])
  const [lastCandyDate, setLastCandyDate] = useState(null)
  const [lastStreakDate, setLastStreakDate] = useState(null)
  const [lastActiveDate, setLastActiveDate] = useState(null)
  const [candies, setCandies] = useState([])
  const [score, setScore] = useState(0)
  const [dailyScore, setDailyScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [mode, setMode] = useState('FOCUS')
  const [theme, setTheme] = useState('day')
  const [highlights, setHighlights] = useState([])
  const [goals, setGoals] = useState([])
  const [stickyNotes, setStickyNotes] = useState([])
  const [deletedItems, setDeletedItems] = useState([])
  const [showNotification, setShowNotification] = useState(null)
  const [isZenMode, setIsZenMode] = useState(false)

  /* DAILY SELF-CARE */
  const [dailySchedule, setDailySchedule] = useState([])       // Permanent daily tasks
  const [dailyTodayTasks, setDailyTodayTasks] = useState([])   // Today-only tasks
  const [dailyCompletions, setDailyCompletions] = useState({}) // { [taskId]: true } — resets daily
  const [dailyExclusions, setDailyExclusions] = useState([])   // { [taskId]: true } — resets daily
  const [dailyRewardCollected, setDailyRewardCollected] = useState(false) // Persisted — resets daily

  const processingRef = useRef(new Set())

  const requireAuth = () => {
    if (!userId) {
      setAuthRequired(true)
      return false
    }
    return true
  }



  /* LOAD */
  useEffect(() => {
    setHasLoaded(false)

    if (!userId) return

    const load = async () => {
      console.log("[Firestore] Loading data for user:", userId)
      try {
        const snap = await getDoc(doc(db, "users", userId))
        if (snap.exists()) {
          const d = snap.data()
          const today = getTodayString()
          const isNewDay = d.lastCandyDate && d.lastCandyDate !== today

          // Task Rollover: ALWAYS move any unfinished past tasks to today on load
          // This runs unconditionally (not just on new-day) to catch tasks that
          // were missed by the old buggy rollover logic
          let loadedTasks = d.tasks || []
          let rolledCount = 0
          loadedTasks = loadedTasks.map(task => {
            if (!task.completed && task.scheduledDate && task.scheduledDate < today) {
              rolledCount++
              return { ...task, scheduledDate: today }
            }
            return task
          })
          if (rolledCount > 0) {
            console.log(`[Rollover] Moved ${rolledCount} unfinished task(s) to today`)
            setTimeout(() => triggerNotification(`${rolledCount} unfinished task${rolledCount > 1 ? 's' : ''} moved to today! 🏃‍♂️`), 500)
          }

          setTasks(loadedTasks)
          setCandies(d.candies || [])
          setScore(d.score || 0)
          setDailyScore(d.dailyScore || 0)
          setStreak(d.streak || 0)
          setLastStreakDate(d.lastStreakDate || null)
          setLastActiveDate(d.lastActiveDate || null)
          setLastCandyDate(d.lastCandyDate || null)
          setHighlights(d.highlights || [])
          setGoals(d.goals || [])
          setStickyNotes(d.stickyNotes || [])
          setDeletedItems(d.deletedItems || [])
          setDailySchedule(d.dailySchedule || [])

          // Daily today tasks & completions — only load if same day
           if (d.lastCandyDate === today) {
            setDailyTodayTasks(d.dailyTodayTasks || [])
            setDailyCompletions(d.dailyCompletions || {})
            setDailyExclusions(d.dailyExclusions || [])
            setDailyRewardCollected(d.dailyRewardCollected || false)
            setDailyScore(d.dailyScore || 0)
          } else {
            setDailyTodayTasks([])
            setDailyCompletions({})
            setDailyExclusions([])
            setDailyRewardCollected(false)
            setDailyScore(0)
          }

          // If loaded data is from a previous day, clear candies immediately
          if (isNewDay) {
            setCandies([])
            setLastCandyDate(today)
          }

          console.log("[Firestore] Load successful.")
          setHasLoaded(true) // SUCCESS
        } else {
          console.log("[Firestore] No existing data for user (new user).")
          setHasLoaded(true) // Confirm new user, safe to save now
        }
      } catch (err) {
        console.error("[Firestore] Load failed! SAVE BLOCKED.", err)
        // DO NOT setHasLoaded(true) here! Blocking save to prevent wiping data.
      }
    }

    load()
    setTheme("day")
  }, [userId])

  useEffect(() => {
    if (!hasLoaded) return

    const today = getTodayString()

    // Activity check for general "New Day" logic
    if (lastActiveDate && lastActiveDate !== today) {
      console.log("🔥 New Day Detected (Active Date Mismatch)")
      setLastActiveDate(today)
    } else if (!lastActiveDate) {
      setLastActiveDate(today)
    }
  }, [hasLoaded, lastActiveDate])


  /* SAVE */
  useEffect(() => {
    // 1. Ensure user is authenticated and data HAS LOADED before attempting any write
    if (!userId || !hasLoaded) {
      console.log("[Firestore] Save blocked: No userId available or data not yet loaded.");
      return;
    }

    // 2. Debounce save to prevent write limits and batch rapid changes
    const timeoutId = setTimeout(async () => {
      console.log("[Firestore] Attempting to save data for user:", userId);
      
      try {
        const payload = {
          tasks,
          candies,
          score,
          dailyScore,
          streak,
          highlights,
          lastCandyDate,
          goals,
          lastStreakDate,
          lastActiveDate,
          stickyNotes,
          deletedItems,
          dailySchedule,
          dailyTodayTasks,
          dailyCompletions,
          dailyExclusions,
          dailyRewardCollected,
          updatedAt: Date.now()
        };

        console.log("[Firestore] Writing payload:", payload);
        
        await setDoc(doc(db, "users", userId), payload);
        console.log("[Firestore] Save successful for user:", userId);
      } catch (err) {
        console.error("[Firestore] CRITICAL Save failed:", err);
      }
    }, 2000); // 2 second debounce for extra safety

    return () => clearTimeout(timeoutId);
    // Include all state dependencies to ensure any change triggers a save
  }, [userId, hasLoaded, tasks, candies, score, dailyScore, streak, highlights, goals, stickyNotes,
    deletedItems,
    lastCandyDate,
    lastStreakDate,
    lastActiveDate,
    dailySchedule,
    dailyTodayTasks,
    dailyCompletions,
    dailyExclusions,
    dailyRewardCollected
  ])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])
  
  /* RECYCLE BIN AUTO-CLEANUP (30 Days) */
  useEffect(() => {
    if (!hasLoaded) return;
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    
    setDeletedItems(prev => {
      const filtered = prev.filter(item => (now - (item.deletedAt || 0)) < thirtyDaysInMs);
      return filtered.length !== prev.length ? filtered : prev;
    });
  }, [hasLoaded, today])


  const [ritualPopup, setRitualPopup] = useState(null) // 'planning', 'reflection', or null

  useEffect(() => {
    const checkTime = () => {
      const now = new Date()
      const currentToday = getTodayString()

      // 1. DATE CHANGE (Midnight Check)
      if (currentToday !== today) {
        console.log("🕛 New Day Detected:", currentToday)
        setToday(currentToday)

        // Clear Jar logic is handled by specific effect below reacting to 'today' change
        // But we can force a notification here
        triggerNotification("New Day! Jar Reset ☀️")
      }

      // 2. 9 PM CHECK (21:00)
      if (now.getHours() === 21 && now.getMinutes() === 0) {
        // Prevent spamming if already open or checked recently?
        // Simple distinct check: if we haven't shown it today
        const lastCheck = localStorage.getItem('focus-flow-9pm-check')
        if (lastCheck !== currentToday) {
          setRitualPopup('planning')
          localStorage.setItem('focus-flow-9pm-check', currentToday)
          // Also switch to Manager Mode to see Inbox as requested
          setMode('MANAGER')
        }
      }
    }

    const interval = setInterval(checkTime, 1000) // Check every second for precision on the minute
    return () => clearInterval(interval)
  }, [today])

  /* NEW DAY LOGIC (Reacts to Date Change) */
  useEffect(() => {
    if (!hasLoaded) return
    
    // Check if the day has changed since our last recorded activity
    if (lastCandyDate && lastCandyDate !== today) {
      console.log("🕛 New Day Detected: Performing reset and rollover")
      
      // 1. Reset Candy Jar
      setCandies([])
      setLastCandyDate(today)

      // 2. Task Rollover: Move unfinished tasks from the past to Today
      setTasks(prev => {
        let rolledCount = 0;
        const updatedTasks = prev.map(task => {
          if (!task.completed && task.scheduledDate && task.scheduledDate < today) {
            rolledCount++;
            return { ...task, scheduledDate: today };
          }
          return task;
        });

        if (rolledCount > 0) {
          triggerNotification(`${rolledCount} unfinished task${rolledCount > 1 ? 's' : ''} moved to today! 🏃‍♂️`);
        }
        
        return updatedTasks;
      });

      // 3. Reset daily self-care for the new day
      setDailyTodayTasks([])
      setDailyCompletions({})
      setDailyExclusions([])
      setDailyRewardCollected(false)
      setDailyScore(0)

      // Party
      triggerConfetti('hard')
    } else if (!lastCandyDate) {
      setLastCandyDate(today)
    }
  }, [today, hasLoaded, lastCandyDate])

  /* SYNC TODAY'S HIGHLIGHT CANDY COUNT */
  useEffect(() => {
    if (!hasLoaded) return;
    setHighlights(prevHighlights => {
      let changed = false;
      const updatedHighlights = prevHighlights.map(h => {
        if (h.date === today && h.candyCount !== candies.length) {
          changed = true;
          return { ...h, candyCount: candies.length };
        }
        return h;
      });
      return changed ? updatedHighlights : prevHighlights;
    });
  }, [candies.length, today, hasLoaded]);

  /* REMOVE OLD SEPARATE CHECKS */

  /* DAILY SELF-CARE: Derived completion status */
  const allDailyTasks = [...dailySchedule, ...dailyTodayTasks].filter(t => !dailyExclusions.includes(t.id))
  const isDailyComplete = allDailyTasks.length > 0 && allDailyTasks.every(t => dailyCompletions[t.id])

  /* DAILY SELF-CARE: Auto-reward when all tasks completed */
  useEffect(() => {
    if (!hasLoaded) return
    if (!isDailyComplete) {
      // If they uncheck a task, we could allow them to get rewarded again? 
      // Usually better to keep it true once earned for the day.
      return
    }
    if (dailyRewardCollected) return
    setDailyRewardCollected(true)

    // Award candy (medium difficulty)
    const points = 20
    setScore(s => s + points)
    setDailyScore(s => s + points)
    setCandies(c => [...c, {
      id: Date.now(),
      difficulty: 'medium',
      completedAt: new Date(),
      color: '#FFD740'
    }])
    setLastCandyDate(getTodayString())
    triggerConfetti('medium')
    triggerNotification('Daily routine complete! +20 points 🌸')
  }, [isDailyComplete, hasLoaded, dailyRewardCollected])

  /* DAILY SELF-CARE ACTIONS */
  const addDailyScheduleTask = (text) => {
    if (!requireAuth()) return
    setDailySchedule(prev => [...prev, { id: Date.now(), text }])
  }

  const removeDailyScheduleTask = (id) => {
    if (!requireAuth()) return
    setDailySchedule(prev => prev.filter(t => t.id !== id))
    setDailyCompletions(prev => { const n = { ...prev }; delete n[id]; return n })
  }

  const addDailyTodayTask = (text) => {
    if (!requireAuth()) return
    setDailyTodayTasks(prev => [...prev, { id: Date.now(), text }])
  }

  const removeDailyTodayTask = (id) => {
    if (!requireAuth()) return
    setDailyTodayTasks(prev => prev.filter(t => t.id !== id))
    setDailyCompletions(prev => { const n = { ...prev }; delete n[id]; return n })
  }

  const completeDailyTask = (id) => {
    if (!requireAuth()) return
    setDailyCompletions(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const skipDailyTask = (id) => {
    if (!requireAuth()) return
    const task = [...dailySchedule, ...dailyTodayTasks].find(t => t.id === id)
    if (task) {
      setDeletedItems(prev => [...prev, { ...task, deletedAt: Date.now(), type: 'daily-task' }])
    }
    setDailyExclusions(prev => prev.includes(id) ? prev : [...prev, id])
    triggerNotification("Removed for today 🗑️")
  }

  const unskipDailyTask = (id) => {
    if (!requireAuth()) return
    setDailyExclusions(prev => prev.filter(skipId => skipId !== id))
  }


  const triggerNotification = (msg) => {
    setShowNotification(msg)
    setTimeout(() => setShowNotification(null), 4000)
  }

  const triggerConfetti = (difficulty) => {
    confetti({
      particleCount: difficulty === 'hard' ? 100 : 50,
      spread: 70,
      origin: { y: 0.6 },
      disableForReducedMotion: true
    })
  }

  /* ACTIONS (PROTECTED) */

  const addTask = (taskData) => {
    if (!requireAuth()) return

    setTasks(prev => [...prev, {
      id: Date.now(),
      title: taskData.title,
      difficulty: taskData.difficulty || 'medium',
      scheduledDate: taskData.scheduledDate || null,
      scheduledTime: taskData.scheduledTime || null,
      recurrence: taskData.recurrence || 'none',
      inInbox: !taskData.scheduledDate,
      completed: false,
      createdAt: new Date().toISOString()
    }])
  }

  const completeTask = (taskId) => {
    if (!requireAuth()) return
    if (processingRef.current.has(taskId)) return

    processingRef.current.add(taskId)
    setTimeout(() => processingRef.current.delete(taskId), 800)

    const task = tasks.find(t => t.id === taskId)
    if (!task || task.completed) return

    const points = task.difficulty === 'hard' ? 50 : task.difficulty === 'medium' ? 20 : 10
    setScore(s => s + points)
    setDailyScore(s => s + points)

    setCandies(c => [...c, {
      id: Date.now(),
      difficulty: task.difficulty,
      completedAt: new Date(),
      color: task.difficulty === 'hard' ? '#FF5252' :
        task.difficulty === 'medium' ? '#FFD740' : '#69F0AE'
    }])

    setLastCandyDate(getTodayString())




    triggerConfetti(task.difficulty)
    triggerNotification(`+${points} points`)

    setTasks(ts => {
      let newTasks = ts.map(t => t.id === taskId ? { ...t, completed: true } : t)

      // --- RECURRENCE LOGIC ---
      if (task.recurrence && task.recurrence !== 'none' && task.scheduledDate) {
        const current = new Date(task.scheduledDate + 'T12:00:00')
        let nextDate = new Date(current)

        if (task.recurrence === 'daily') {
          nextDate.setDate(current.getDate() + 1)
        } else if (task.recurrence === 'weekly') {
          nextDate.setDate(current.getDate() + 7)
        } else if (task.recurrence === 'monthly') {
          nextDate.setMonth(current.getMonth() + 1)
        }

        const nextDateStr = nextDate.toISOString().split('T')[0]

        newTasks.push({
          ...task,
          id: Date.now() + 1, // Ensure unique ID
          scheduledDate: nextDateStr,
          completed: false,
          createdAt: new Date().toISOString()
        })

        triggerNotification(`See you next ${task.recurrence === 'daily' ? 'time' : task.recurrence}! 📅`)
      }

      return newTasks
    })
  }

  const deleteTask = (taskId, rescheduleOnly = false) => {
    if (!requireAuth()) return
    const task = tasks.find(t => t.id === taskId)
    if (task) {
      // 1. Always move current instance to deleted bin
      setDeletedItems(prev => [...prev, { ...task, deletedAt: Date.now(), type: 'task' }])
      
      // 2. Remove from active tasks
      setTasks(prev => {
        let newTasks = prev.filter(t => t.id !== taskId)

        // 3. If reschedule requested and recurring, add next instance
        if (rescheduleOnly && task.recurrence && task.recurrence !== 'none' && task.scheduledDate) {
          const current = new Date(task.scheduledDate + 'T12:00:00')
          let nextDate = new Date(current)

          if (task.recurrence === 'daily') {
            nextDate.setDate(current.getDate() + 1)
          } else if (task.recurrence === 'weekly') {
            nextDate.setDate(current.getDate() + 7)
          } else if (task.recurrence === 'monthly') {
            nextDate.setMonth(current.getMonth() + 1)
          }

          const nextDateStr = nextDate.toISOString().split('T')[0]
          
          newTasks.push({
            ...task,
            id: Date.now() + 1,
            scheduledDate: nextDateStr,
            completed: false,
            createdAt: new Date().toISOString()
          })
          
          triggerNotification(`Rescheduled for next ${task.recurrence === 'daily' ? 'time' : task.recurrence}! 📅`)
        } else {
          triggerNotification("Task moved to Deleted 🗑️")
        }

        return newTasks
      })
    }
  }

  const scheduleTask = (taskId, dateStr) => {
    if (!requireAuth()) return
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, scheduledDate: dateStr, inInbox: false } : t))
  }

  const moveTaskToInbox = (taskId) => {
    if (!requireAuth()) return
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, scheduledDate: null, inInbox: true } : t))
  }

  const reorderTask = (draggedTaskId, targetTaskId) => {
    if (draggedTaskId === targetTaskId) return
    setTasks(prev => {
      const dragged = prev.find(t => t.id === draggedTaskId)
      if (!dragged) return prev
      const without = prev.filter(t => t.id !== draggedTaskId)
      const targetIdx = without.findIndex(t => t.id === targetTaskId)
      if (targetIdx === -1) return prev
      const result = [...without]
      result.splice(targetIdx, 0, dragged)
      return result
    })
  }

  const addHighlight = (text, date, mood) => {
    if (!requireAuth()) return

    const today = date
    if (lastStreakDate === today) return

    setHighlights(prev => [
      ...prev,
      {
        id: Date.now(),
        text,
        date: today,
        mood,
        candyCount: candies.length
      }
    ])

    setStreak(prev => prev + 1)
    setLastStreakDate(today)
  }




  const addGoal = (text) => {
    if (!requireAuth()) return

    setGoals(prev =>
      [
        ...prev,
        { id: Date.now(), text, completed: false }
      ]
    )
  }

  const toggleGoal = (id) => {
    if (!requireAuth()) return

    setGoals(prev =>
      prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g)
    )
  }

  const updateGoal = (id, updates) => {
    if (!requireAuth()) return
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g))
  }

  const deleteGoal = (id) => {
    if (!requireAuth()) return
    const goal = goals.find(g => g.id === id)
    if (goal) {
      setDeletedItems(prev => [...prev, { ...goal, deletedAt: Date.now(), type: 'goal' }])
      setGoals(prev => prev.filter(g => g.id !== id))
      triggerNotification("Goal moved to Deleted 🗑️")
    }
  }
  const addStickyNote = (text = '', color = '#FFF9C4', x = 0, y = 0) => {
    if (!requireAuth()) return

    setStickyNotes(prev => [
      ...prev,
      {
        id: Date.now(),
        text,
        color,
        x,
        y,
        height: 200, // Default height
        rotation: Math.random() * 6 - 3
      }
    ])
  }

  const updateStickyNote = (id, updates) => {
    if (!requireAuth()) return

    setStickyNotes(prev =>
      prev.map(n => n.id === id ? { ...n, ...updates } : n)
    )
  }

  const deleteStickyNote = (id) => {
    if (!requireAuth()) return
    const note = stickyNotes.find(n => n.id === id)
    if (note) {
      setDeletedItems(prev => [...prev, { ...note, deletedAt: Date.now(), type: 'note' }])
      setStickyNotes(prev => prev.filter(n => n.id !== id))
      triggerNotification("Note moved to Deleted 🗑️")
    }
  }


  return (
    <GameContext.Provider value={{
      tasks,
      candies,
      score,
      dailyScore,
      streak,
      mode,
      setMode,
      addTask,
      completeTask,
      deleteTask,
      scheduleTask,
      moveTaskToInbox,
      reorderTask,
      highlights,
      goals,
      stickyNotes,
      theme,
      showNotification,
      isZenMode,
      setIsZenMode,
      authRequired,
      setAuthRequired,
      requireAuth,
      addGoal,
      triggerNotification,

      toggleGoal,
      updateGoal,
      deleteGoal,
      addHighlight,


      addStickyNote,
      updateStickyNote,
      deleteStickyNote,
      deletedItems,
      restoreItem: (id) => {
        const item = deletedItems.find(i => i.id === id);
        if (!item) return;
        
        if (item.type === 'task') setTasks(prev => [...prev, item]);
        else if (item.type === 'goal') setGoals(prev => [...prev, item]);
        else if (item.type === 'note') setStickyNotes(prev => [...prev, item]);
        else if (item.type === 'daily-task') {
          setDailyExclusions(prev => prev.filter(skipId => skipId !== id));
        }
        
        setDeletedItems(prev => prev.filter(i => i.id !== id));
        triggerNotification("Item restored! ✨");
      },
      permanentDelete: (id) => {
        setDeletedItems(prev => prev.filter(i => i.id !== id));
        triggerNotification("Permanently deleted.");
      },
      today,
      ritualPopup,
      setRitualPopup,

      // Daily self-care
      dailySchedule,
      dailyTodayTasks,
      dailyCompletions,
      isDailyComplete,
      addDailyScheduleTask,
      removeDailyScheduleTask,
      addDailyTodayTask,
      removeDailyTodayTask,
      completeDailyTask,
      skipDailyTask,
      unskipDailyTask,
      dailyExclusions

    }}>
      {children}
    </GameContext.Provider>
  )
}
