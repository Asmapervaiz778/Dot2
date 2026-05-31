import { supabase } from '../lib/supabaseClient';

const fromDbTask = (task = {}) => ({
  ...task,
  dueDate: task.dueDate ?? task.due_date ?? null,
});

/** Build a row Supabase accepts (snake_case only, no stray camelCase keys). */
const toDbInsert = (taskData = {}) => {
  const due = taskData.due_date ?? taskData.dueDate;
  const row = {
    title: taskData.title,
    description: taskData.description ?? null,
    priority: taskData.priority ?? 'medium',
    status: taskData.status ?? 'todo',
    user_id: taskData.user_id,
    created_by: taskData.created_by ?? taskData.user_id,
  };
  if (taskData.assigned_to) {
    row.assigned_to = taskData.assigned_to;
  }
  if (due !== undefined && due !== null && due !== '') {
    row.due_date = due;
  }
  return row;
};

const toDbUpdate = (updates = {}) => {
  const row = {};
  if ('title' in updates) row.title = updates.title;
  if ('description' in updates) row.description = updates.description;
  if ('priority' in updates) row.priority = updates.priority;
  if ('status' in updates) row.status = updates.status;
  if ('user_id' in updates) row.user_id = updates.user_id;
  if ('assigned_to' in updates) row.assigned_to = updates.assigned_to;
  if ('due_date' in updates || 'dueDate' in updates) {
    const due = updates.due_date ?? updates.dueDate;
    row.due_date = due === '' ? null : due ?? null;
  }
  return row;
};

export const createTask = async (taskData) => {
  const { data, error } = await supabase
    .from('tasks')
    .insert([toDbInsert(taskData)])
    .select();
  return { data: data?.map(fromDbTask), error };
};

/** 
 * Get tasks based on role:
 *  - Admin/Manager: all tasks (RLS handles filtering)
 *  - Member: only tasks where user_id = userId OR assigned_to = userId
 * 
 * NOTE: We do NOT use foreign key joins here to avoid 400 errors.
 * Instead, we fetch tasks first, then fetch creator names separately if needed.
 */
export const getTasks = async (userId, role = 'member') => {
  let query = supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (role === 'member') {
    query = query.or(`user_id.eq.${userId},assigned_to.eq.${userId}`);
  }

  const { data, error } = await query;
  return { data: data?.map(fromDbTask), error };
};

export const updateTask = async (taskId, updates) => {
  const { data, error } = await supabase
    .from('tasks')
    .update(toDbUpdate(updates))
    .eq('id', taskId)
    .select();
  return { data: data?.map(fromDbTask), error };
};

export const deleteTask = async (taskId) => {
  const { data, error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);
  return { data, error };
};

/** Deletes all tasks owned by the user */
export const deleteAllTasksForUser = async (userId) => {
  const { error } = await supabase.from('tasks').delete().eq('user_id', userId);
  return { error };
};