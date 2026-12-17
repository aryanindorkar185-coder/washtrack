import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your-supabase')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

/**
 * Subscribe to real-time Postgres changes across CampusWash tables when
 * Supabase credentials are configured. Returns an unsubscribe cleanup fn.
 */
export function subscribeToCampusWashRealtime(
  onTableChange: (table: string, payload: unknown) => void
): () => void {
  if (!supabase) return () => {};

  const tables = [
    'laundry_bags',
    'bag_items',
    'pickup_slots',
    'messages',
    'concerns',
    'delay_broadcasts',
    'notifications',
  ];

  const channel: RealtimeChannel = supabase.channel('campuswash-live');

  tables.forEach((table) => {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      (payload) => onTableChange(table, payload)
    );
  });

  channel.subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
