import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TareasComponent } from '../tareas/tareas.component';
import Swal from 'sweetalert2';
import { AuthService } from '../../Services/auth/auth.service';
import { CrudServiceService } from '../../Services/CrudService/crud-service.service';
import { ValidarCorreo } from '../../Models/ValidarCorreo';

@Component({
  selector: 'app-validar-correo',
  standalone: true,
  imports: [CommonModule, RouterModule, TareasComponent],
  templateUrl: './validar-correo.component.html',
  styleUrl: './validar-correo.component.css'
})
export class ValidarCorreoComponent implements OnInit {
  mensaje: string = "";
  mensajeSuccess: boolean = false;
  loading: boolean = true;

  constructor(private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private crudService: CrudServiceService
  ) { }

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.loading = false;
      this.mensajeSuccess = false;
      this.mensaje = "Token inválido o no proporcionado.";
      return;
    }

    this.validarToken(token);
  }


  validarToken(token: string): void {
    this.crudService.getById<ValidarCorreo>('ValidarEmail', { token: token }).subscribe({
      next: response => {
        if (response.success) {
          setTimeout(() => {
            this.mensajeSuccess = true;
            this.mensaje = "¡Tu cuenta ha sido activada exitosamente!";
            this.loading = false;

          }, 1500);
        } else {
          setTimeout(() => {
            this.mensajeSuccess = false;
            this.mensaje = "No se pudo activar la cuenta. El enlace es inválido o ha expirado.";
            this.loading = false;
          }, 1500);
        }
      },
      error: err => {
        setTimeout(() => {
          this.mensajeSuccess = false;
          this.mensaje = "No se pudo activar la cuenta. El enlace es inválido o ha expirado.";
          this.loading = false;
        }, 1500);
      }
    });
  }
}
