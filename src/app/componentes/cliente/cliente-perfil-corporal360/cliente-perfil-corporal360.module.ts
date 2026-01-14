import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientePerfilCorporal360RoutingModule } from './cliente-perfil-corporal360-routing.module';
import { ClientePerfilCorporal360Component } from './cliente-perfil-corporal360.component';
import {SharedModule} from "../../../theme/shared/shared.module";
import {DataTablesModule} from "angular-datatables";
import {NgbModalModule, NgbTooltipModule} from "@ng-bootstrap/ng-bootstrap";
import {HistoriaClinicaModule} from "../cliente-perfil-componentes/historia-clinica/historia-clinica.module";
import {ContratosModule} from "../cliente-perfil-componentes/contratos/contratos.module";
import {
  EvolucionTratamientoModule
} from "../cliente-perfil-componentes/evolucion-tratamiento/evolucion-tratamiento.module";
import {DocumentosClienteModule} from "../cliente-perfil-componentes/documentos/documentos-cliente.module";
import {DocumentoAnulacionModule} from "../../documento/documento/documento-anulacion/documento-anulacion.module";


@NgModule({
  declarations: [ClientePerfilCorporal360Component],
  imports: [
    CommonModule,
    ClientePerfilCorporal360RoutingModule,
    SharedModule,
    DataTablesModule,
    NgbTooltipModule,
    NgbModalModule,
    HistoriaClinicaModule,
    ContratosModule,
    EvolucionTratamientoModule,
    DocumentosClienteModule,
    DocumentoAnulacionModule
  ],
  exports: [ClientePerfilCorporal360Component],
  providers: [],
  bootstrap: [ClientePerfilCorporal360Component]
})
export class ClientePerfilCorporal360Module { }
