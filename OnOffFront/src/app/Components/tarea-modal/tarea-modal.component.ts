import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskUser } from '../../Models/TaskUser';

@Component({
  selector: 'app-tarea-modal',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './tarea-modal.component.html',
  styleUrls: ['./tarea-modal.component.css']
})
export class TareaModalComponent {

  // Recibe tarea para editar
  @Input() task: TaskUser | null = null;

  // Controla visibilidad del modal
  @Input() isOpen: boolean = false;

  // Eventos hacia componente padre
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<TaskUser>();

  taskForm!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      id: [0],
      idUsers: [0],
      nameTask: ['', Validators.required],
      dateTask: ['', Validators.required],
      complete: [false]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']) {

      if (!this.task) {
        this.taskForm.reset({
          id: 0,
          idUsers: 0,
          nameTask: '',
          dateTask: '',
          complete: false
        });
        return;
      }

      const fecha = this.task.dateTask?.substring(0, 10) || '';

      this.taskForm.patchValue({
        ...this.task,
        dateTask: fecha
      });
    }
  }

  // Cierra el modal
  closeModal() {
    this.close.emit();
  }

  // Guarda la tarea
  saveTask() {
    if (this.taskForm.invalid) return;
    this.save.emit(this.taskForm.value);
  }

}
