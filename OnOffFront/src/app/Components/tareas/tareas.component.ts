import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TaskUser } from '../../Models/TaskUser';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../Services/auth/auth.service';
import { CrudServiceService } from '../../Services/CrudService/crud-service.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectIdUser } from '../../Services/auth/auth.selectors';
import Swal from 'sweetalert2';
import { TareaModalComponent } from "../tarea-modal/tarea-modal.component";

@Component({
  selector: 'app-tareas',
  standalone: true,
  imports: [CommonModule, FormsModule, TareaModalComponent],
  templateUrl: './tareas.component.html',
  styleUrl: './tareas.component.css'
})
export class TareasComponent implements OnInit {
  // Lista original
  public idUser: string | null = "";
  tasks!: TaskUser[];
  tasksEdit!: TaskUser;
  @Output() accion = new EventEmitter<TaskUser[]>();
  modalShow!: boolean;

  constructor(
    private authService: AuthService,
    private router: Router,
    private crudService: CrudServiceService,
    private store: Store
  ) {

  }

  ngOnInit() {
    this.store.select(selectIdUser).subscribe(id => {
      this.idUser = id;

      if (this.idUser) {
        this.GetAll(null); // carga inicial
      }
    });
  }

  filter: string = 'all';

  setFilter(value?: string | null) {
    let estado: boolean | null = null;
    if (value)
      this.filter = value;

    if (!this.idUser) return;
    if (value) {
      estado =
        value === 'all' ? null :
          value === 'completed' ? true :
            false;
    }
    else {
      estado =
        this.filter === 'all' ? null :
          this.filter === 'completed' ? true :
            false;
    }

    this.GetAll(estado);
  }

  GetAll(estado: boolean | null): void {
    if (!this.idUser) return;

    this.crudService
      .getById<TaskUser[]>('Tareas/GetAllTasksByIdUseFilter', { id: Number(this.idUser), estado })
      .subscribe({
        next: response => {
          if (response.success) {
            this.tasks = response.data;
            this.accion.emit(response.data);
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Oops...',
              text: response.error || 'Error inesperado'
            });
          }
        },
        error: err => {
          Swal.fire({
            icon: 'error',
            title: `Error ${err.status}`,
            text: err?.error?.error || 'Ocurrió un error inesperado'
          });
        }
      });
  }

  UpdateTasks(taskUser: TaskUser): void {
    if (!this.idUser) return;

    this.crudService
      .update<TaskUser>('Tareas', taskUser, { id: Number(taskUser.id) })
      .subscribe({
        next: response => {
          if (response.success) {
            this.setFilter(null);
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Oops...',
              text: response.error || 'Error inesperado'
            });
          }
        },
        error: err => {
          Swal.fire({
            icon: 'error',
            title: `Error ${err.status}`,
            text: err?.error?.error || 'Ocurrió un error inesperado'
          });
        }
      });
  }

  // Cargar datos al formulario para editar
  editTask(taskUser: TaskUser) {
    this.tasksEdit = taskUser;
    this.modalShow = true;
  }

  // Eliminar
  deleteTask(index: number) {

    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(result => {

      if (!result.isConfirmed) return;

      // Si confirma, eliminar:
      this.crudService.delete<TaskUser>('Tareas', index, 'id').subscribe(
        response => {
          if (response) {
            Swal.fire({
              icon: 'success',
              title: 'Eliminado',
              text: 'La tarea ha sido eliminada correctamente'
            });
            // Refrescar lista según filtro actual
            this.setFilter(null);

          } else {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error al eliminar la tarea'
            });
          }
        },
        error => {

          let errors = error.error.errors?.[0];

          if (errors?.title) {
            Swal.fire({
              icon: 'error',
              title: errors.title,
              text: 'Error ' + errors.detail
            });
          } else {
            errors = error.error.errors;

            Swal.fire({
              icon: 'error',
              title: (errors?.Name?.[0] || '') + ' ' + (errors?.Selected?.[0] || ''),
              text: 'Error'
            });
          }
        }
      );
    });
  }

  // Marcar como completada / pendiente
  toggleComplete(taskUser: TaskUser) {
    taskUser.complete = !taskUser.complete;
    this.UpdateTasks(taskUser);
  }

  // Limpiar formulario
  resetForm() {

  }

  saveTaskModal(task: TaskUser) {
    if (task.id === 0) {
      // Crear
      task.idUsers = Number(this.idUser);
      this.crudService.post<TaskUser>('Tareas', task).subscribe(response => {
        if (response.success) {
          Swal.fire('Creado', 'Tarea creada correctamente', 'success');
          this.modalShow = false;
          this.setFilter(null);
        }
      });
    } else {
      // Editar
      this.UpdateTasks(task);
      this.modalShow = false;
    }
  }

  openCreateModal() {
    this.tasksEdit = {
      id: 0,
      idUsers: Number(this.idUser),
      nameTask: '',
      dateTask: '',
      complete: false
    };

    this.modalShow = true;
  }

  closeModal() {
    this.modalShow = false;
  }

  newTask() {
    this.tasksEdit = {
      id: 0,
      idUsers: 0,
      nameTask: '',
      dateTask: '',
      complete: false
    };

    this.modalShow = true;
  }

}
