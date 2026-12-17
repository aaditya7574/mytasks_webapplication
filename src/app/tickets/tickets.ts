import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { NgSelectModule } from '@ng-select/ng-select';
import { toast } from 'ngx-sonner';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import {
  LucideCalendar,
  LucideColumns3,
  LucideLayoutGrid,
  LucideList,
  LucideLogOut,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideTrash2,
} from '@lucide/angular';
import { AuthServiceTs } from '../auth/auth.service.ts';
import { TicketsService } from './tickets.service';
import { TicketBottomSheet } from './ticket-bottom-sheet/ticket-bottom-sheet';

@Component({
  selector: 'app-tickets',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
    NgSelectModule,
    TicketBottomSheet,
    LucideSearch,
    LucidePlus,
    LucideLayoutGrid,
    LucideColumns3,
    LucideList,
    LucideLogOut,
    LucideCalendar,
    LucidePencil,
    LucideTrash2,
  ],
  templateUrl: './tickets.html',
  styleUrl: './tickets.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tickets implements OnInit {
  private authService = inject(AuthServiceTs);
  private ticketsService = inject(TicketsService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  searchControl = new FormControl('');
  priority$ = new BehaviorSubject<string>('');
  refresh$ = new BehaviorSubject<void>(undefined);

  activeView = signal('column');
  priorityFilter = signal('All');
  sortBy = signal('default');

  isSheetOpen = signal(false);
  sheetMode = signal<'add' | 'edit'>('add');
  selectedTicket = signal<any>(null);
  defaultStatus = signal('Todo');

  tickets = signal<any[]>([]);
  assignees = signal<any[]>([]);

  priorityFilterOptions = ['All', 'High', 'Medium', 'Low'];
  sortOptions = [
    { label: 'Sort: Default', value: 'default' },
    { label: 'Sort: Title', value: 'title' },
    { label: 'Sort: Priority', value: 'priority' },
    { label: 'Sort: Due Date', value: 'due_date' },
  ];

  sortedTickets = computed(() => {
    const list = this.tickets();
    const sort = this.sortBy();

    if (sort === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sort === 'priority') {
      const rank: any = { High: 1, Medium: 2, Low: 3 };
      return [...list].sort((a, b) => (rank[a.priority] || 99) - (rank[b.priority] || 99));
    }
    if (sort === 'due_date') {
      return [...list].sort(
        (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      );
    }
    return list;
  });

  todoTickets = computed(() => this.sortedTickets().filter((t) => t.status === 'Todo'));
  inProgressTickets = computed(() => this.sortedTickets().filter((t) => t.status === 'In Progress'));
  doneTickets = computed(() => this.sortedTickets().filter((t) => t.status === 'Done'));

  ngOnInit(): void {
    this.loadAssignees();

    combineLatest([
      this.searchControl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
      this.priority$,
      this.refresh$,
    ])
      .pipe(
        switchMap(([search, priority]) =>
          this.ticketsService.getTasks({ search: search ?? '', priority }).pipe(
            catchError(() => {
              toast.error('Failed to load tasks.');
              return of([]);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res) => {
        this.tickets.set(Array.isArray(res) ? res : res?.data || []);
      });
  }

  loadAssignees(): void {
    this.ticketsService.getAssignees().subscribe({
      next: (res) => this.assignees.set(Array.isArray(res) ? res : res?.data || []),
      error: () => toast.error('Failed to load assignees.'),
    });
  }

  onPriorityChange(value: string): void {
    this.priorityFilter.set(value);
    this.priority$.next(value === 'All' ? '' : value);
  }

  setView(view: string): void {
    this.activeView.set(view);
  }

  openAddSheet(status = 'Todo'): void {
    this.sheetMode.set('add');
    this.selectedTicket.set(null);
    this.defaultStatus.set(status);
    this.isSheetOpen.set(true);
  }

  openEditSheet(ticket: any): void {
    this.sheetMode.set('edit');
    this.selectedTicket.set({ ...ticket });
    this.defaultStatus.set(ticket.status);
    this.isSheetOpen.set(true);
  }

  closeSheet(): void {
    this.isSheetOpen.set(false);
    this.selectedTicket.set(null);
  }

  handleSaveTicket(data: any): void {
    const request$ = data.id
      ? this.ticketsService.updateTask(data.id, data)
      : this.ticketsService.createTask(data);

    request$.subscribe({
      next: () => {
        toast.success(data.id ? 'Task updated successfully!' : 'Task created successfully!');
        this.closeSheet();
        this.refresh$.next();
      },
      error: (err) => toast.error(err?.error?.message || 'Failed to save task.'),
    });
  }

  deleteTicket(id: number, event: Event): void {
    event.stopPropagation();
    this.ticketsService.deleteTask(id).subscribe({
      next: () => {
        this.tickets.update((list) => list.filter((t) => t.id !== id));
        toast.success('Task deleted.');
      },
      error: (err) => toast.error(err?.error?.message || 'Failed to delete task.'),
    });
  }

  onDrop(event: CdkDragDrop<any[]>, targetStatus: string): void {
    const moved = event.item.data;
    if (!moved || (event.previousContainer === event.container && event.previousIndex === event.currentIndex)) {
      return;
    }

    const previous = this.tickets();
    this.tickets.update((list) =>
      list.map((t) => (t.id === moved.id ? { ...t, status: targetStatus } : t))
    );

    if (moved.status !== targetStatus) {
      this.ticketsService.updateTask(moved.id, { ...moved, status: targetStatus }).subscribe({
        next: () => toast.success(`Moved to ${targetStatus}`),
        error: () => {
          this.tickets.set(previous);
          toast.error('Failed to update task status.');
        },
      });
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    if (dateStr.includes('-')) {
      const [year, month, day] = dateStr.split('-');
      return `${month}/${day}/${year}`;
    }
    return dateStr;
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  getPriorityClass(priority: string): string {
    const classes: any = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' };
    return classes[priority] || 'badge-low';
  }

  onSignOut(): void {
    this.authService.logout().subscribe({
      next: () => {
        localStorage.removeItem('auth_token');
        toast.success('Signed out successfully!');
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        localStorage.removeItem('auth_token');
        toast.info('Signed out.');
        this.router.navigate(['/auth/login']);
      },
    });
  }
}
