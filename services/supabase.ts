
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kkjclgbdubqefvhnwsqn.supabase.co';
// Note: If this key doesn't start with 'eyJ', it might be incorrect.
const supabaseAnonKey = 'sb_publishable_D-L8-d84yis7IB8_bjTOSg_vcGH8yDM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
