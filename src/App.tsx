/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Dog, Task, HealthLog, ActivityLog, UserProfile, TeamMember, NotificationSettings } from './types';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import DogsListView from './components/DogsListView';
import TasksOverviewView from './components/TasksOverviewView';
import HealthLogsView from './components/HealthLogsView';
import SettingsView from './components/SettingsView';

import {
  INITIAL_DOGS,
  INITIAL_TASKS,
  INITIAL_HEALTH_LOGS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_TEAM,
  DEFAULT_PROFILE,
  DEFAULT_NOTIFICATIONS
} from './initialData';

export default function App() {
  // Navigation Router View
  const [activeView, setActiveView] = useState<'dashboard' | 'dogs' | 'tasks' | 'health' | 'settings'>('dashboard');
  const [selectedDogId, setSelectedDogId] = useState<string | null>(null);

  // Core collections status
  const [dogs, setDogs] = useState<Dog[]>(() => {
    try {
      const stored = localStorage.getItem('paw_dogs');
      return stored ? JSON.parse(stored) : INITIAL_DOGS;
    } catch {
      return INITIAL_DOGS;
    }
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const stored = localStorage.getItem('paw_tasks');
      return stored ? JSON.parse(stored) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  const [healthLogs, setHealthLogs] = useState<HealthLog[]>(() => {
    try {
      const stored = localStorage.getItem('paw_health');
      return stored ? JSON.parse(stored) : INITIAL_HEALTH_LOGS;
    } catch {
      return INITIAL_HEALTH_LOGS;
    }
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    try {
      const stored = localStorage.getItem('paw_activity');
      return stored ? JSON.parse(stored) : INITIAL_ACTIVITY_LOGS;
    } catch {
      return INITIAL_ACTIVITY_LOGS;
    }
  });

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem('paw_user');
      return stored ? JSON.parse(stored) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [team, setTeam] = useState<TeamMember[]>(() => {
    try {
      const stored = localStorage.getItem('paw_team');
      return stored ? JSON.parse(stored) : INITIAL_TEAM;
    } catch {
      return INITIAL_TEAM;
    }
  });

  const [notifications, setNotifications] = useState<NotificationSettings>(() => {
    try {
      const stored = localStorage.getItem('paw_notifications');
      return stored ? JSON.parse(stored) : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  // Local Storage Synchronization Effects
  useEffect(() => {
    localStorage.setItem('paw_dogs', JSON.stringify(dogs));
  }, [dogs]);

  useEffect(() => {
    localStorage.setItem('paw_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('paw_health', JSON.stringify(healthLogs));
  }, [healthLogs]);

  useEffect(() => {
    localStorage.setItem('paw_activity', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('paw_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('paw_team', JSON.stringify(team));
  }, [team]);

  useEffect(() => {
    localStorage.setItem('paw_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Handler to add system logs
  const handleAddActivityLog = (operator: string, action: string, type: 'system' | 'adopt' | 'add_dog') => {
    const newLog: ActivityLog = {
      id: `act_${Date.now()}`,
      operator,
      action,
      time: '刚刚',
      type
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 19)]);
  };

  // Systems Full Restore Handler
  const handleResetSystem = () => {
    localStorage.removeItem('paw_dogs');
    localStorage.removeItem('paw_tasks');
    localStorage.removeItem('paw_health');
    localStorage.removeItem('paw_activity');
    localStorage.removeItem('paw_user');
    localStorage.removeItem('paw_team');
    localStorage.removeItem('paw_notifications');
    window.location.reload();
  };

  // Route Views Render
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView 
            dogs={dogs}
            tasks={tasks}
            setTasks={setTasks}
            activityLogs={activityLogs}
            user={user}
            setActiveView={setActiveView}
            setSelectedDogId={setSelectedDogId}
          />
        );
      case 'dogs':
        return (
          <DogsListView 
            dogs={dogs}
            setDogs={setDogs}
            tasks={tasks}
            setTasks={setTasks}
            healthLogs={healthLogs}
            setHealthLogs={setHealthLogs}
            selectedDogId={selectedDogId}
            setSelectedDogId={setSelectedDogId}
            onAddActivityLog={handleAddActivityLog}
          />
        );
      case 'tasks':
        return (
          <TasksOverviewView 
            tasks={tasks}
            setTasks={setTasks}
          />
        );
      case 'health':
        return (
          <HealthLogsView 
            healthLogs={healthLogs}
            setHealthLogs={setHealthLogs}
            dogs={dogs}
          />
        );
      case 'settings':
        return (
          <SettingsView 
            user={user}
            setUser={setUser}
            notifications={notifications}
            setNotifications={setNotifications}
            onResetSystem={handleResetSystem}
            onAddActivityLog={handleAddActivityLog}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f4fbf8] text-[#161d1b]">
      {/* Sidebar (Includes left side panels for desktop & bottom drawer bar for mobile) */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={(v) => {
          setSelectedDogId(null); // Reset detail page index whenever user shifts views
          setActiveView(v);
        }} 
        user={user}
        onAddNewDogClick={() => {
          setSelectedDogId(null);
          setActiveView('dogs');
          // Dispatch micro event of triggering newly adding form UI
          setTimeout(() => {
            const btn = document.querySelector('button[title="新增狗只档案"]') as HTMLButtonElement;
            if (btn) btn.click();
          }, 100);
        }}
      />

      {/* Main Mainframes */}
      <main className="lg:pl-72 pb-24 lg:pb-8 transition-all">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          {renderView()}
        </div>
      </main>
    </div>
  );
}

