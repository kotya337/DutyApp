import { NativeModules, Platform } from 'react-native';
import type { Task } from '../types';

type WidgetTaskPayload = {
  id: string;
  title: string;
  deadline: number;
  priority: Task['priority'];
  status: Task['status'];
};

type WidgetBridgeModule = {
  syncActiveTasks: (tasksJson: string) => void;
  refreshWidget: () => void;
};

const moduleRef = NativeModules.WidgetBridge as WidgetBridgeModule | undefined;

function toWidgetPayload(task: Task): WidgetTaskPayload {
  return {
    id: task.id,
    title: task.title,
    deadline: new Date(task.deadline).getTime(),
    priority: task.priority,
    status: task.status,
  };
}

export function syncWidgetTasks(tasks: Task[]): void {
  if (Platform.OS !== 'android' || !moduleRef?.syncActiveTasks) return;

  const activeTasks = tasks
    .filter((task) => task.status === 'active')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .map(toWidgetPayload);

  moduleRef.syncActiveTasks(JSON.stringify(activeTasks));
}

