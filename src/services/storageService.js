import { supabase } from '../lib/supabaseClient';

const BUCKET = 'task-attachments';

export async function uploadTaskAttachment(userId, taskId, file) {
  if (!userId || !file) {
    return { path: null, publicUrl: null, error: new Error('Missing file or user') };
  }

  const safeName = file.name.replace(/[^\w.\-]/g, '_');
  const path = `${userId}/${taskId || 'new'}/${Date.now()}_${safeName}`;

  const { data, error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    return { path: null, publicUrl: null, error };
  }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: pub?.publicUrl || null,
    error: null,
  };
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
