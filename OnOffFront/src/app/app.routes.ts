import { Routes } from '@angular/router';
import { LoginComponent } from './Components/login/login.component';
import { guardLoginGuard } from './Guards/GuardLogin/guard-login.guard';
import { DashboardComponent } from './Components/dashboard/dashboard.component';
import { TareasComponent } from './Components/tareas/tareas.component';
import { ValidarCorreoComponent } from './Components/validar-correo/validar-correo.component';

export const routes: Routes = [
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'validarcorreo',
        component: ValidarCorreoComponent
    },
    {
        path: 'home',
        component: DashboardComponent,
        canActivate: [guardLoginGuard]
    },
    {
        path: 'tareas',
        component: TareasComponent,
        canActivate: [guardLoginGuard]
    }
];
