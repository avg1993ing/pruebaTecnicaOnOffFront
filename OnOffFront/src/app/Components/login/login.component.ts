import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CrudServiceService } from '../../Services/CrudService/crud-service.service';
import { AuthService } from '../../Services/auth/auth.service';
import Swal from 'sweetalert2';
import { LoginRequest } from '../../Models/LoginRequest';
import { Login } from '../../Models/Login';
import { CrearUsuarioComponent } from "../crear-usuario/crear-usuario.component";
import { Users } from '../../Models/Users';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, CrearUsuarioComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  crearUsuarioModal: boolean = false;
  constructor(
    private fb: FormBuilder,  // Inyecta FormBuilder
    private authService: AuthService,
    private router: Router,
    private crudService: CrudServiceService
  ) {
    this.loginForm = this.fb.group({
      nameUser: ['', [Validators.required, Validators.email]],
      passwordUser: ['', Validators.required]
    });
  }

  loginForm!: FormGroup;

  ngOnInit(): void {
    // Crea el formulario en ngOnInit
    this.loginForm = this.fb.group({
      nameUser: ['', [Validators.required]],  // Agrega validación de campo requerido
      passwordUser: ['', [Validators.required]]   // Agrega validación de campo requerido
    });
  }

  login() {
    // Verifica si el formulario es válido antes de proceder
    if (this.loginForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Por favor llene todos los campos correctamente'
      });
      return;
    }

    // Obtén los valores del formulario
    const loginModel: LoginRequest = this.loginForm.value;
    // Compara el usuario y la contraseña
    this.crudService.Login<Login>('Login', loginModel).subscribe({
      next: response => {
        if (response.success) {
          // Login correcto
          this.authService.saveToken(response.data.token, response.data.idUser);
          this.router.navigate(['/home']);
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

  openCrearUsuarioModal() {
    this.crearUsuarioModal = true;
  }

  closeCrearUsuarioModal() {
    this.crearUsuarioModal = false;
  }

  guardarUsuario(usuario: Users) {
    this.crudService.post<Users>('Users', usuario).subscribe(response => {
      if (response.success) {
      }
    });
    this.crearUsuarioModal = false;
  }
}
