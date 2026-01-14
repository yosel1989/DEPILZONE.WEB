import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PerfilClienteComponent } from './cliente-perfil.component';

const routes: Routes = [
    {
        path: '', component: PerfilClienteComponent,
        children: [
          { path: '', redirectTo: 'General', pathMatch: 'full' },
          {path: 'Laser', loadChildren: () => import('../cliente-perfil-laser/cliente-perfil-laser.module').then(e => e.ClientePerfilLaserModule)},
          {path: 'Aclaramiento', loadChildren: () => import('../cliente-perfil-aclaramiento/cliente-perfil-aclaramiento.module').then(e => e.ClientePerfilAclaramientoModule)},
          {path: 'Corporal360', loadChildren: () => import('../cliente-perfil-corporal360/cliente-perfil-corporal360.module').then(e => e.ClientePerfilCorporal360Module)},
          {path: 'General', loadChildren: () => import('../cliente-perfil-datosgenerales/cliente-perfil-datosgenerales.module').then(e => e.ClientePerfilDatosgeneralesModule)},
          {path: 'Ajustes', loadChildren: () => import('../cliente-perfil-ajustes/cliente-perfil-ajustes.module').then(e => e.ClientePerfilAjustesModule)},
        ]
    }
];
@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ClientePerfilRoutingModule { }
