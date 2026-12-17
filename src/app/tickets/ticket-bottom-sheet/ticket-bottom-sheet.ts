import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NgSelectModule } from '@ng-select/ng-select';
import {
  LucideCalendar,
  LucideFileText,
  LucideFlag,
  LucideListChecks,
  LucideX,
} from '@lucide/angular';

@Component({
  selector: 'app-ticket-bottom-sheet',
  imports: [
    FormsModule,
    NgSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    LucideFileText,
    LucideCalendar,
    LucideListChecks,
    LucideFlag,
    LucideX,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './ticket-bottom-sheet.html',
  styleUrl: './ticket-bottom-sheet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TicketBottomSheet {
  isOpen = input(false);
  mode = input<'add' | 'edit'>('add');
  ticket = input<any>(null);
  defaultStatus = input('Todo');
  assignees = input<any[]>([]);

  closeSheet = output<void>();
  saveTicket = output<any>();

  title = '';
  assignee_id: number | null = null;
  status = 'Todo';
  priority = 'Medium';
  dueDateObj: Date | null = new Date();

  statusOptions = ['Todo', 'In Progress', 'Done'];
  priorityOptions = ['Low', 'Medium', 'High'];

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;

      const current = this.ticket();
      if (this.mode() === 'edit' && current) {
        this.title = current.title;
        this.assignee_id = current.assignee_id ?? null;
        this.status = current.status;
        this.priority = current.priority;
        this.dueDateObj = this.parseDate(current.due_date);
      } else {
        this.title = '';
        this.assignee_id = this.assignees()[0]?.id ?? null;
        this.status = this.defaultStatus() || 'Todo';
        this.priority = 'Medium';
        this.dueDateObj = new Date();
      }
    });
  }

  onSubmit(): void {
    if (!this.title.trim() || !this.assignee_id || !this.dueDateObj) {
      return;
    }

    const current = this.ticket();
    this.saveTicket.emit({
      id: this.mode() === 'edit' && current ? current.id : undefined,
      title: this.title.trim(),
      assignee_id: this.assignee_id,
      status: this.status,
      priority: this.priority,
      due_date: this.formatDate(this.dueDateObj),
    });
  }

  onClose(): void {
    this.closeSheet.emit();
  }

  private parseDate(value: string): Date {
    if (!value) return new Date();
    return value.includes('-') ? new Date(`${value}T00:00:00`) : new Date(value);
  }

  private formatDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }
}
