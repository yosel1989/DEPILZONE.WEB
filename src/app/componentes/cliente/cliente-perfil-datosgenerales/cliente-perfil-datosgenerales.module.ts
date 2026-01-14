import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientePerfilDatosgeneralesRoutingModule } from './cliente-perfil-datosgenerales-routing.module';
import { ClientePerfilDatosgeneralesComponent } from './cliente-perfil-datosgenerales.component';
import {MatRippleModule} from "@angular/material/core";


@NgModule({
  declarations: [ClientePerfilDatosgeneralesComponent],
  imports: [
    CommonModule,
    ClientePerfilDatosgeneralesRoutingModule,
    MatRippleModule
  ],
  exports: [ClientePerfilDatosgeneralesComponent],
  providers: [],
  bootstrap: [ClientePerfilDatosgeneralesComponent]
})
export class ClientePerfilDatosgeneralesModule { }
