import { createClient } from '@supabase/supabase-js';
import { AISubmission, ReviewHistoryEntry, SubmissionStatus, UserProfile } from '../types';

// Read Supabase credentials from Vite environment variables
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

// Check if live Supabase keys are configured in the environment
export const hasSupabaseKeys = Boolean(supabaseUrl && supabaseAnonKey);

// Check if live Supabase is configured and not manually bypassed
export const isSupabaseConfigured = hasSupabaseKeys && localStorage.getItem('force_local_sandbox') !== 'true';

// Initialize Supabase client if configured
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ============================================================================
// SQL SCHEMA SETUP (For user's reference in Supabase SQL Editor)
// ============================================================================
export const SUPABASE_SQL_SETUP = `-- Supabase SQL Setup for Corporate AI Submission Portal

-- 1. Create Profiles Table (extends Auth Users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

create policy "Allow public read access to profiles" on public.profiles
  for select using (true);

create policy "Allow users to update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- 2. Create Submissions Table
create table public.submissions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  user_email text not null,
  user_name text not null,
  project_name text not null,
  department text not null,
  use_case text not null,
  model_used text not null,
  safety_ethical text not null,
  estimated_roi text not null,
  contact_email text not null,
  status text not null default 'Submitted' check (status in ('Draft', 'Submitted', 'Under Technical Review', 'Under Ethical Review', 'Approved', 'Rejected')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Submissions
alter table public.submissions enable row level security;

create policy "Users can view their own submissions" on public.submissions
  for select using (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can insert their own submissions" on public.submissions
  for insert with check (auth.uid() = user_id);

create policy "Users/Admins can update submissions" on public.submissions
  for update using (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- 3. Create Review History Table
create table public.review_history (
  id uuid default gen_random_uuid() primary key,
  submission_id uuid references public.submissions(id) on delete cascade not null,
  reviewer_name text not null,
  reviewer_email text not null,
  status_from text not null,
  status_to text not null,
  comment text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Review History
alter table public.review_history enable row level security;

create policy "Anyone authenticated can view review history" on public.review_history
  for select using (auth.uid() is not null);

create policy "Admins can insert review history" on public.review_history
  for insert with check (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- 4. Set up Auth trigger to create Profile automatically
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'New User'),
    -- Set first user as admin, or use metadata
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
`;

// ============================================================================
// LOCAL STORAGE FALLBACK SERVICE (When Supabase is not yet configured)
// ============================================================================

const STORAGE_KEYS = {
  PROFILES: 'corp_ai_profiles',
  SUBMISSIONS: 'corp_ai_submissions',
  REVIEWS: 'corp_ai_reviews',
  SESSION: 'corp_ai_session',
};

// Initial database seeding if empty
const seedLocalDB = () => {
  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    const defaultProfiles: UserProfile[] = [
      {
        id: 'admin-id-123',
        email: 'admin@corporate.ai',
        fullName: 'Eleanor Vance (AI Director)',
        role: 'admin',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'user-id-abc',
        email: 'developer@corporate.ai',
        fullName: 'Marcus Miller (Senior Architect)',
        role: 'user',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(defaultProfiles));
  }

  if (!localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)) {
    const defaultSubmissions: AISubmission[] = [
      {
        id: 'sub-1',
        userId: 'user-id-abc',
        userEmail: 'developer@corporate.ai',
        userName: 'Marcus Miller',
        projectName: 'SmartLogistics Optimization Suite',
        department: 'Operations & Supply Chain',
        useCase: 'Using transformer models to optimize route scheduling and predict warehouse stock bottlenecks in real-time. This replaces manually managed heuristic planning spreadsheets.',
        modelUsed: 'Gemini 2.5 Flash',
        safetyEthical: 'Anonymized client shipping data. Filtered out localized socio-economic identifiers to avoid algorithmic bias in delivery tier assignment.',
        estimatedRoi: '22% reduction in fleet idle times, estimated annual savings of $450,000.',
        contactEmail: 'm.miller@corporate.ai',
        status: 'Approved',
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'sub-2',
        userId: 'user-id-abc',
        userEmail: 'developer@corporate.ai',
        userName: 'Marcus Miller',
        projectName: 'Enterprise Document Co-Pilot',
        department: 'Legal & Compliance',
        useCase: 'An internal RAG system querying contract templates, parsing non-disclosure agreements, and generating first-draft regulatory filing responses.',
        modelUsed: 'Gemini 2.5 Pro',
        safetyEthical: 'Data isolated strictly in corporate virtual cloud. Strict role-based query permissions so employee documents are unsearchable by other divisions.',
        estimatedRoi: 'Saves an average of 4.5 hours per contract review; projected Legal turnaround improvement of 40%.',
        contactEmail: 'm.miller@corporate.ai',
        status: 'Under Technical Review',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'sub-3',
        userId: 'user-id-abc',
        userEmail: 'developer@corporate.ai',
        userName: 'Marcus Miller',
        projectName: 'CodeScribe Autocomplete',
        department: 'Engineering',
        useCase: 'Deploying locally hosted LLM helper plug-ins to autocomplete proprietary syntax across internal software repositories.',
        modelUsed: 'Custom Fine-Tuned Model',
        safetyEthical: 'Fully offline execution. Zero external data leak paths. Strict block on scanning keys or passwords using Pre-Commit hooks.',
        estimatedRoi: 'Estimated developer velocity increase of 15% across core engineering repositories.',
        contactEmail: 'm.miller@corporate.ai',
        status: 'Submitted',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(defaultSubmissions));
  }

  if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
    const defaultReviews: ReviewHistoryEntry[] = [
      {
        id: 'rev-1',
        submissionId: 'sub-1',
        reviewerName: 'Eleanor Vance (AI Director)',
        reviewerEmail: 'admin@corporate.ai',
        statusFrom: 'Submitted',
        statusTo: 'Under Technical Review',
        comment: 'Technical design matches cloud compliance parameters. Escalating to check route prioritization metrics.',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'rev-2',
        submissionId: 'sub-1',
        reviewerName: 'Eleanor Vance (AI Director)',
        reviewerEmail: 'admin@corporate.ai',
        statusFrom: 'Under Technical Review',
        statusTo: 'Approved',
        comment: 'High ROI, ethical compliance forms fully validated. Clear path for initial sandbox staging. Proceed with implementation.',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'rev-3',
        submissionId: 'sub-2',
        reviewerName: 'Eleanor Vance (AI Director)',
        reviewerEmail: 'admin@corporate.ai',
        statusFrom: 'Submitted',
        statusTo: 'Under Technical Review',
        comment: 'RAG structure approved. Please provide a data compliance log indicating the server locations for model fine-tuning or vector embeddings.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(defaultReviews));
  }
};

// Execute seed
seedLocalDB();

const getLocalProfiles = (): UserProfile[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || '[]');
const getLocalSubmissions = (): AISubmission[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBMISSIONS) || '[]');
const getLocalReviews = (): ReviewHistoryEntry[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]');

const saveLocalSubmissions = (subs: AISubmission[]) => localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));
const saveLocalReviews = (revs: ReviewHistoryEntry[]) => localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(revs));

// Listeners for real-time emulation
type AuthChangeListener = (user: UserProfile | null) => void;
type DatabaseChangeListener = () => void;

const authListeners = new Set<AuthChangeListener>();
const dbListeners = new Set<DatabaseChangeListener>();

const triggerAuthChange = (user: UserProfile | null) => {
  authListeners.forEach(listener => listener(user));
};

const triggerDbChange = () => {
  dbListeners.forEach(listener => listener());
};

// ============================================================================
// CONSOLIDATED SERVICE INTERFACE (Exposing either live Supabase or Local Demo)
// ============================================================================

export const authService = {
  // Sign up a new user
  signUp: async (email: string, password: string, fullName: string, forceAdmin = false): Promise<{ user: UserProfile | null; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: forceAdmin ? 'admin' : 'user',
            }
          }
        });
        if (error) throw error;
        
        if (data.user) {
          // Check if profile was already created by the trigger, else fetch/create it
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            return {
              user: {
                id: profile.id,
                email: profile.email,
                fullName: profile.full_name,
                role: profile.role,
                createdAt: profile.created_at,
              },
              error: null
            };
          } else {
            // Wait brief moment or manually insert
            const profileData = {
              id: data.user.id,
              email: data.user.email || email,
              full_name: fullName,
              role: forceAdmin ? 'admin' : 'user',
              created_at: new Date().toISOString()
            };
            await supabase.from('profiles').upsert(profileData);
            return {
              user: {
                id: profileData.id,
                email: profileData.email,
                fullName: profileData.full_name,
                role: profileData.role as 'user' | 'admin',
                createdAt: profileData.created_at,
              },
              error: null
            };
          }
        }
        return { user: null, error: new Error('User sign up completed but no profile created') };
      } catch (err: any) {
        return { user: null, error: err };
      }
    } else {
      // Mock local signup
      const profiles = getLocalProfiles();
      if (profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
        return { user: null, error: new Error('Email already registered') };
      }

      const newUser: UserProfile = {
        id: 'usr-' + Math.random().toString(36).substr(2, 9),
        email: email.toLowerCase(),
        fullName,
        role: forceAdmin ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };

      profiles.push(newUser);
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));

      // Auto login after sign up
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(newUser));
      triggerAuthChange(newUser);

      return { user: newUser, error: null };
    }
  },

  // Sign in an existing user
  signIn: async (email: string, password: string): Promise<{ user: UserProfile | null; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;

        if (data.user) {
          const { data: profile, error: pError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (pError || !profile) {
            // Profile fallback
            return {
              user: {
                id: data.user.id,
                email: data.user.email || '',
                fullName: data.user.user_metadata?.full_name || 'Corporate Employee',
                role: 'user',
                createdAt: new Date().toISOString(),
              },
              error: null
            };
          }

          return {
            user: {
              id: profile.id,
              email: profile.email,
              fullName: profile.full_name,
              role: profile.role,
              createdAt: profile.created_at,
            },
            error: null
          };
        }
        return { user: null, error: new Error('Failed to sign in') };
      } catch (err: any) {
        return { user: null, error: err };
      }
    } else {
      // Mock local signin
      const profiles = getLocalProfiles();
      const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());

      // Accept any password for mock demo ease of use
      if (!user) {
        return { user: null, error: new Error('Invalid email or user not found') };
      }

      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
      triggerAuthChange(user);
      return { user, error: null };
    }
  },

  // Sign out user
  signOut: async (): Promise<{ error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      return { error };
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      triggerAuthChange(null);
      return { error: null };
    }
  },

  // Get currently logged-in user session
  getCurrentUser: async (): Promise<UserProfile | null> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          return {
            id: profile.id,
            email: profile.email,
            fullName: profile.full_name,
            role: profile.role,
            createdAt: profile.created_at,
          };
        }
        return null;
      } catch {
        return null;
      }
    } else {
      const session = localStorage.getItem(STORAGE_KEYS.SESSION);
      return session ? JSON.parse(session) : null;
    }
  },

  // Listen to auth state changes
  onAuthStateChange: (callback: AuthChangeListener) => {
    if (isSupabaseConfigured && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            callback({
              id: profile.id,
              email: profile.email,
              fullName: profile.full_name,
              role: profile.role,
              createdAt: profile.created_at,
            });
          } else {
            callback({
              id: session.user.id,
              email: session.user.email || '',
              fullName: session.user.user_metadata?.full_name || 'Corporate Employee',
              role: 'user',
              createdAt: new Date().toISOString(),
            });
          }
        } else {
          callback(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      authListeners.add(callback);
      // Immediately call with current state
      const current = localStorage.getItem(STORAGE_KEYS.SESSION);
      callback(current ? JSON.parse(current) : null);

      return () => {
        authListeners.delete(callback);
      };
    }
  }
};

export const databaseService = {
  // Fetch submissions. If admin, returns all submissions. If user, returns only theirs.
  getSubmissions: async (user: UserProfile): Promise<{ data: AISubmission[]; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from('submissions').select('*');
        if (user.role !== 'admin') {
          query = query.eq('user_id', user.id);
        }
        
        // Sort descending
        query = query.order('created_at', { ascending: false });

        const { data, error } = await query;
        if (error) throw error;

        const formatted: AISubmission[] = (data || []).map(item => ({
          id: item.id,
          userId: item.user_id,
          userEmail: item.user_email,
          userName: item.user_name,
          projectName: item.project_name,
          department: item.department,
          useCase: item.use_case,
          modelUsed: item.model_used,
          safetyEthical: item.safety_ethical,
          estimatedRoi: item.estimated_roi,
          contactEmail: item.contact_email,
          status: item.status as SubmissionStatus,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        }));

        return { data: formatted, error: null };
      } catch (err: any) {
        return { data: [], error: err };
      }
    } else {
      // Mock local fetching
      const all = getLocalSubmissions();
      let filtered = all;
      if (user.role !== 'admin') {
        filtered = all.filter(s => s.userId === user.id);
      }
      
      // Sort newest first
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return { data: filtered, error: null };
    }
  },

  // Create a new submission
  createSubmission: async (
    user: UserProfile, 
    submission: Omit<AISubmission, 'id' | 'userId' | 'userEmail' | 'userName' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<{ data: AISubmission | null; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const payload = {
          user_id: user.id,
          user_email: user.email,
          user_name: user.fullName,
          project_name: submission.projectName,
          department: submission.department,
          use_case: submission.useCase,
          model_used: submission.modelUsed,
          safety_ethical: submission.safetyEthical,
          estimated_roi: submission.estimatedRoi,
          contact_email: submission.contactEmail,
          status: 'Submitted', // Start with submitted
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabase
          .from('submissions')
          .insert(payload)
          .select()
          .single();

        if (error) throw error;

        const formatted: AISubmission = {
          id: data.id,
          userId: data.user_id,
          userEmail: data.user_email,
          userName: data.user_name,
          projectName: data.project_name,
          department: data.department,
          useCase: data.use_case,
          modelUsed: data.model_used,
          safetyEthical: data.safety_ethical,
          estimatedRoi: data.estimated_roi,
          contactEmail: data.contact_email,
          status: data.status as SubmissionStatus,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };

        return { data: formatted, error: null };
      } catch (err: any) {
        return { data: null, error: err };
      }
    } else {
      // Mock local save
      const submissions = getLocalSubmissions();
      const newSub: AISubmission = {
        id: 'sub-' + Math.random().toString(36).substr(2, 9),
        userId: user.id,
        userEmail: user.email,
        userName: user.fullName,
        projectName: submission.projectName,
        department: submission.department,
        useCase: submission.useCase,
        modelUsed: submission.modelUsed,
        safetyEthical: submission.safetyEthical,
        estimatedRoi: submission.estimatedRoi,
        contactEmail: submission.contactEmail,
        status: 'Submitted',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      submissions.push(newSub);
      saveLocalSubmissions(submissions);

      // Create initial history entry
      const reviews = getLocalReviews();
      const firstReview: ReviewHistoryEntry = {
        id: 'rev-' + Math.random().toString(36).substr(2, 9),
        submissionId: newSub.id,
        reviewerName: 'System Trigger',
        reviewerEmail: 'system@corporate.ai',
        statusFrom: 'Draft' as SubmissionStatus,
        statusTo: 'Submitted' as SubmissionStatus,
        comment: 'AI Initiative submitted successfully and queued for review.',
        createdAt: new Date().toISOString(),
      };
      reviews.push(firstReview);
      saveLocalReviews(reviews);

      triggerDbChange();
      return { data: newSub, error: null };
    }
  },

  // Admin updates a submission's status and adds a comment
  updateSubmissionStatus: async (
    submissionId: string,
    currentStatus: SubmissionStatus,
    newStatus: SubmissionStatus,
    comment: string,
    adminUser: UserProfile
  ): Promise<{ success: boolean; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        // Start a manual batch update since it's client-side (no transactions needed here)
        // 1. Update the submission status and updated_at
        const { error: subError } = await supabase
          .from('submissions')
          .update({
            status: newStatus,
            updated_at: new Date().toISOString(),
          })
          .eq('id', submissionId);

        if (subError) throw subError;

        // 2. Add history entry
        const { error: revError } = await supabase
          .from('review_history')
          .insert({
            submission_id: submissionId,
            reviewer_name: adminUser.fullName,
            reviewer_email: adminUser.email,
            status_from: currentStatus,
            status_to: newStatus,
            comment: comment,
            created_at: new Date().toISOString(),
          });

        if (revError) throw revError;

        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err };
      }
    } else {
      // Mock local update
      const submissions = getLocalSubmissions();
      const subIdx = submissions.findIndex(s => s.id === submissionId);
      if (subIdx === -1) {
        return { success: false, error: new Error('Submission not found') };
      }

      // Update submission status
      submissions[subIdx].status = newStatus;
      submissions[subIdx].updatedAt = new Date().toISOString();
      saveLocalSubmissions(submissions);

      // Add review entry
      const reviews = getLocalReviews();
      const newReview: ReviewHistoryEntry = {
        id: 'rev-' + Math.random().toString(36).substr(2, 9),
        submissionId: submissionId,
        reviewerName: adminUser.fullName,
        reviewerEmail: adminUser.email,
        statusFrom: currentStatus,
        statusTo: newStatus,
        comment: comment,
        createdAt: new Date().toISOString(),
      };
      reviews.push(newReview);
      saveLocalReviews(reviews);

      triggerDbChange();
      return { success: true, error: null };
    }
  },

  // Get full review history / audit logs for a specific submission
  getReviewHistory: async (submissionId: string): Promise<{ data: ReviewHistoryEntry[]; error: Error | null }> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('review_history')
          .select('*')
          .eq('submission_id', submissionId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formatted: ReviewHistoryEntry[] = (data || []).map(item => ({
          id: item.id,
          submissionId: item.submission_id,
          reviewerName: item.reviewer_name,
          reviewerEmail: item.reviewer_email,
          statusFrom: item.status_from as SubmissionStatus,
          statusTo: item.status_to as SubmissionStatus,
          comment: item.comment,
          createdAt: item.created_at,
        }));

        return { data: formatted, error: null };
      } catch (err: any) {
        return { data: [], error: err };
      }
    } else {
      const all = getLocalReviews();
      const filtered = all.filter(r => r.submissionId === submissionId);
      // Sort newest first
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return { data: filtered, error: null };
    }
  },

  // Subscribe to changes (replaces web sockets with local callback listeners for demo)
  onDatabaseChange: (callback: DatabaseChangeListener) => {
    if (isSupabaseConfigured && supabase) {
      // In Supabase, use realtime subscription
      const channel = supabase
        .channel('schema-db-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'submissions' },
          () => {
            callback();
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'review_history' },
          () => {
            callback();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      dbListeners.add(callback);
      return () => {
        dbListeners.delete(callback);
      };
    }
  }
};
