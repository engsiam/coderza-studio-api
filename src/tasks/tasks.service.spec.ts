import { PaginationQueryDto } from '../common/pagination';
import { JwtPayload } from '../common/types';
import { InMemoryStudioRepository } from '../store/in-memory.repository';
import { TasksService } from './tasks';

const member: JwtPayload = { sub: 'usr_member', email: 'member@coderza.demo', role: 'member', name: 'Nusrat Jahan' };
const manager: JwtPayload = { sub: 'usr_manager', email: 'manager@coderza.demo', role: 'manager', name: 'Tanvir Hasan' };

describe('TasksService', () => {
  let tasks: TasksService;
  let repo: InMemoryStudioRepository;

  beforeEach(() => {
    repo = new InMemoryStudioRepository();
    tasks = new TasksService(repo);
  });

  it('paginates and filters by status', () => {
    const query = Object.assign(new PaginationQueryDto(), { page: 1, limit: 5, status: 'todo' });
    const result = tasks.list(query);
    expect(result.data.length).toBeLessThanOrEqual(5);
    expect(result.data.every((t) => (t as { status: string }).status === 'todo')).toBe(true);
    expect(result.meta.total).toBeGreaterThan(5);
  });

  it('notifies the assignee when a task is created', () => {
    const before = repo.notifications.size;
    tasks.create(
      { title: 'Review landing copy', projectId: 'prj_storefront', assigneeId: 'usr_member' },
      manager,
    );
    expect(repo.notifications.size).toBe(before + 1);
  });

  it('forbids members from editing tasks that are not theirs', () => {
    const othersTask = [...repo.tasks.values()].find((t) => t.assigneeId === 'usr_member2')!;
    expect(() => tasks.update(othersTask.id, { status: 'done' }, member)).toThrow();
  });

  it('lets members move their own tasks', () => {
    const ownTask = [...repo.tasks.values()].find((t) => t.assigneeId === 'usr_member')!;
    const updated = tasks.update(ownTask.id, { status: 'review' }, member);
    expect(updated.status).toBe('review');
  });
});
