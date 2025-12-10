import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Users } from '../../Models/Users';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-crear-usuario',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule,FormsModule],
  templateUrl: './crear-usuario.component.html',
  styleUrl: './crear-usuario.component.css'
})
export class CrearUsuarioComponent {

  @Input() isOpen: boolean = false;      // Para abrir/cerrar modal
  @Input() user: Users | null = null;    // Para editar usuario

  @Output() save = new EventEmitter<Users>();
  @Output() close = new EventEmitter<void>();

  userForm!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.userForm = this.fb.group({
      id: [0],
      nameUser: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      passwordUser: ['', [Validators.required, Validators.minLength(6)]],
      passwordConfirm: ['', [Validators.required]]
    }, {
      validators: this.passwordsMatch
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['user'] && this.user) {
      this.userForm.patchValue({
        ...this.user,
        passwordUser: '',
        passwordConfirm: ''
      });
    } else if (!this.user) {
      this.userForm.reset({
        id: 0,
        nameUser: '',
        email: '',
        passwordUser: '',
        passwordConfirm: ''
      });
    }
  }

  // Validación personalizada de contraseñas
  passwordsMatch(form: FormGroup) {
    const pass = form.get('passwordUser')?.value;
    const confirm = form.get('passwordConfirm')?.value;
    return pass === confirm ? null : { passwordsMismatch: true };
  }

  closeModal() {
    this.close.emit();
  }

  saveUser() {
    if (this.userForm.invalid) return;

    const formValue = this.userForm.value;
    const userToSave: Users = {
      id: formValue.id,
      nameUser: formValue.nameUser,
      email: formValue.email,
      passwordUser: formValue.passwordUser
    };

    this.save.emit(userToSave);
  }
}