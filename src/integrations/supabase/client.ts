import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://hoswsrzfpjroaosqeurg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_W9XVgkAww7ny-o5qq6IRCA_J7xcXfNo";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
