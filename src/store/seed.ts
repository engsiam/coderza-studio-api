import * as bcrypt from 'bcryptjs';
import {
  AppNotification,
  Client,
  Project,
  Task,
  User,
} from '../common/types';
import { StudioRepository } from './repository';

/** Demo credentials are published on the landing page on purpose. */
export const DEMO_USERS = [
  { id: 'usr_admin', name: 'Ayesha Rahman', email: 'admin@coderza.demo', password: 'Admin@123', role: 'admin' as const, title: 'Studio Director' },
  { id: 'usr_manager', name: 'Tanvir Hasan', email: 'manager@coderza.demo', password: 'Manager@123', role: 'manager' as const, title: 'Delivery Manager' },
  { id: 'usr_member', name: 'Nusrat Jahan', email: 'member@coderza.demo', password: 'Member@123', role: 'member' as const, title: 'Senior Product Designer' },
  { id: 'usr_member2', name: 'Ariful Islam', email: 'ariful@coderza.demo', password: 'Member@123', role: 'member' as const, title: 'Backend Engineer' },
  { id: 'usr_client', name: 'Sarah Mitchell', email: 'client@coderza.demo', password: 'Client@123', role: 'client' as const, title: 'Client — Northwind Retail' },
];

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();
const daysAhead = (d: number) => new Date(now + d * 86400000).toISOString();

export function seedRepository(repo: StudioRepository): void {
  for (const u of DEMO_USERS) {
    const user: User = {
      id: u.id,
      name: u.name,
      email: u.email,
      passwordHash: bcrypt.hashSync(u.password, 10),
      role: u.role,
      title: u.title,
      createdAt: daysAgo(120),
    };
    repo.users.set(user.id, user);
  }

  const clients: Client[] = [
    { id: 'cli_northwind', name: 'Sarah Mitchell', company: 'Northwind Retail', email: 'sarah@northwind.example', phone: '+1-555-0101', industry: 'E-commerce', status: 'active', createdAt: daysAgo(90) },
    { id: 'cli_brightpath', name: 'David Osei', company: 'BrightPath Education', email: 'david@brightpath.example', phone: '+44-20-7946-0102', industry: 'EdTech', status: 'active', createdAt: daysAgo(74) },
    { id: 'cli_medilink', name: 'Dr. Farhana Karim', company: 'MediLink Health', email: 'farhana@medilink.example', phone: '+880-1700-000103', industry: 'Healthcare', status: 'active', createdAt: daysAgo(61) },
    { id: 'cli_urbanNest', name: 'Liam Carter', company: 'UrbanNest Realty', email: 'liam@urbannest.example', phone: '+1-555-0104', industry: 'Real Estate', status: 'lead', createdAt: daysAgo(12) },
    { id: 'cli_fittrack', name: 'Emma Wilson', company: 'FitTrack Labs', email: 'emma@fittrack.example', phone: '+61-2-5550-0105', industry: 'Fitness', status: 'paused', createdAt: daysAgo(48) },
    { id: 'cli_greenbyte', name: 'Kenji Sato', company: 'GreenByte Energy', email: 'kenji@greenbyte.example', phone: '+81-3-5550-0106', industry: 'CleanTech', status: 'active', createdAt: daysAgo(33) },
  ];
  clients.forEach((c) => repo.clients.set(c.id, c));

  const projects: Project[] = [
    { id: 'prj_storefront', name: 'Northwind Storefront Rebuild', description: 'Headless e-commerce storefront with sub-second search and one-page checkout.', clientId: 'cli_northwind', status: 'active', priority: 'high', budget: 48000, deadline: daysAhead(38), memberIds: ['usr_manager', 'usr_member', 'usr_member2'], createdAt: daysAgo(45) },
    { id: 'prj_lms', name: 'BrightPath LMS Platform', description: 'Course delivery, quizzes and cohort analytics for 40k learners.', clientId: 'cli_brightpath', status: 'active', priority: 'critical', budget: 72000, deadline: daysAhead(64), memberIds: ['usr_manager', 'usr_member2'], createdAt: daysAgo(58) },
    { id: 'prj_telemed', name: 'MediLink Telehealth App', description: 'Video consultations, e-prescriptions and appointment scheduling.', clientId: 'cli_medilink', status: 'active', priority: 'high', budget: 65000, deadline: daysAhead(52), memberIds: ['usr_member', 'usr_member2'], createdAt: daysAgo(40) },
    { id: 'prj_portal', name: 'UrbanNest Property Portal', description: 'Listing search with map clustering and agent CRM.', clientId: 'cli_urbanNest', status: 'planning', priority: 'medium', budget: 39000, deadline: daysAhead(90), memberIds: ['usr_manager'], createdAt: daysAgo(9) },
    { id: 'prj_fitness', name: 'FitTrack Companion App', description: 'Workout plans, streaks and wearable sync.', clientId: 'cli_fittrack', status: 'on_hold', priority: 'low', budget: 27000, deadline: daysAhead(120), memberIds: ['usr_member'], createdAt: daysAgo(70) },
    { id: 'prj_dashboard', name: 'GreenByte Energy Dashboard', description: 'Real-time solar fleet monitoring and carbon reporting.', clientId: 'cli_greenbyte', status: 'completed', priority: 'medium', budget: 34000, deadline: daysAgo(6), memberIds: ['usr_manager', 'usr_member', 'usr_member2'], createdAt: daysAgo(95) },
  ];
  projects.forEach((p) => repo.projects.set(p.id, p));

  const taskSeed: Array<[string, string, string, string, Task['status'], Task['priority'], number]> = [
    ['Design checkout flow v2', 'prj_storefront', 'usr_member', 'Wireframes to hi-fi for one-page checkout.', 'in_progress', 'high', 4],
    ['Implement product search API', 'prj_storefront', 'usr_member2', 'Faceted search with typo tolerance.', 'review', 'high', 2],
    ['Cart persistence across devices', 'prj_storefront', 'usr_member2', 'Sync guest cart after login.', 'todo', 'medium', 9],
    ['Payment gateway integration', 'prj_storefront', 'usr_member2', 'Cards + wallet payments with webhooks.', 'todo', 'critical', 14],
    ['Course player with resume', 'prj_lms', 'usr_member2', 'Resume playback position per learner.', 'in_progress', 'high', 6],
    ['Quiz engine and grading', 'prj_lms', 'usr_member2', 'Auto-graded quizzes with explanations.', 'todo', 'high', 16],
    ['Cohort analytics dashboard', 'prj_lms', 'usr_member', 'Completion funnels for instructors.', 'todo', 'medium', 21],
    ['Accessibility audit (WCAG AA)', 'prj_lms', 'usr_member', 'Keyboard nav and contrast fixes.', 'done', 'medium', -3],
    ['Video consultation rooms', 'prj_telemed', 'usr_member2', 'WebRTC rooms with waiting lobby.', 'in_progress', 'critical', 7],
    ['E-prescription PDF service', 'prj_telemed', 'usr_member2', 'Signed PDFs with QR verification.', 'todo', 'high', 12],
    ['Doctor availability calendar', 'prj_telemed', 'usr_member', 'Slot booking with timezone handling.', 'review', 'medium', 3],
    ['Map clustering for listings', 'prj_portal', 'usr_member2', 'Cluster 50k listings at zoom levels.', 'todo', 'medium', 25],
    ['Agent CRM pipeline board', 'prj_portal', 'usr_member', 'Kanban pipeline for property agents.', 'todo', 'low', 30],
    ['Wearable sync (HealthKit)', 'prj_fitness', 'usr_member2', 'Import workouts and heart-rate zones.', 'todo', 'low', 40],
    ['Streaks and badges system', 'prj_fitness', 'usr_member', 'Gamified consistency rewards.', 'done', 'low', -10],
    ['Fleet map live tiles', 'prj_dashboard', 'usr_member', 'Live status tiles for 1,200 panels.', 'done', 'medium', -8],
    ['Carbon report export', 'prj_dashboard', 'usr_member2', 'Monthly CO2 savings PDF/CSV export.', 'done', 'medium', -6],
    ['Sprint planning and backlog grooming', 'prj_storefront', 'usr_manager', 'Refine next two sprints with client.', 'in_progress', 'medium', 1],
  ];
  taskSeed.forEach(([title, projectId, assigneeId, description, status, priority, due], i) => {
    const task: Task = {
      id: `tsk_${String(i + 1).padStart(3, '0')}`,
      title,
      description,
      projectId,
      assigneeId,
      status,
      priority,
      dueDate: due >= 0 ? daysAhead(due) : daysAgo(-due),
      createdAt: daysAgo(20 - (i % 10)),
      updatedAt: daysAgo(i % 5),
    };
    repo.tasks.set(task.id, task);
  });

  const notifications: AppNotification[] = [
    { id: 'ntf_001', userId: 'usr_member', type: 'task_assigned', title: 'New task assigned', message: 'You were assigned "Design checkout flow v2".', read: false, createdAt: daysAgo(1) },
    { id: 'ntf_002', userId: 'usr_manager', type: 'project_update', title: 'Project completed', message: 'GreenByte Energy Dashboard was marked completed.', read: false, createdAt: daysAgo(2) },
    { id: 'ntf_003', userId: 'usr_admin', type: 'system', title: 'Weekly studio summary', message: '6 projects, 18 tasks, 4 active clients this week.', read: true, createdAt: daysAgo(3) },
  ];
  notifications.forEach((n) => repo.notifications.set(n.id, n));
}
