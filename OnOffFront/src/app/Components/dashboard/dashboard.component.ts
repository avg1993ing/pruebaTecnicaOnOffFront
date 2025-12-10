import { Component, inject } from '@angular/core';
import { AuthService } from '../../Services/auth/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CrudServiceService } from '../../Services/CrudService/crud-service.service';
import { TaskUser } from '../../Models/TaskUser';
import { Store } from '@ngrx/store';
import { selectIdUser } from '../../Services/auth/auth.selectors';
import Swal from 'sweetalert2';
import { TareasComponent } from "../tareas/tareas.component";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterModule, TareasComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  public idUser: string | null = "";
  listTaskUser!: TaskUser[];
  totalTareas = 0;
  tareasCompletadas = 0;
  tareasPendientes = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private crudService: CrudServiceService
  ) {
    this.GetAll();
    this.GetIdUSer();
  }

  GetIdUSer() {
    const store = inject(Store);
    store.select(selectIdUser).subscribe(t => {
      this.idUser = t;
    });
  }

  logout() {
    this.authService.removeToken();
    this.router.navigate(['/login']);
  }

  GetAll(): void {
    this.crudService.getById<TaskUser[]>('Tareas/GetAllTasksByIdUseFilter', { id: Number(this.idUser) }).subscribe({
      next: response => {
        if (response.success) {
          this.listTaskUser = response.data;
          this.totalTareas = response.data.length;
          this.tareasCompletadas = response.data.filter(x => x.complete).length;
          this.tareasPendientes = response.data.filter(x => x.complete === false).length;
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: response.error || 'Usuario o contraseña incorrecta'
          });
        }
      },
      error: err => {
        const backendError = err?.error?.error || 'Ocurrió un error inesperado';
        Swal.fire({
          icon: 'error',
          title: `Error ${err.status}`,
          text: backendError
        });
      }
    });
  }

  accionPadre(listTaskUser: TaskUser[]) {
    this.GetAll();
  }
}
