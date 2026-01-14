import { LOCALE_ID, NgModule } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { PreferenteRoutingModule } from './preferente-routing.module';
import { SharedModule } from '../../theme/shared/shared.module';
import { MatInputModule } from '@angular/material/Input';
import { MatButtonModule } from '@angular/material/Button';
import { DataTablesModule } from 'angular-datatables';
import { PreferenteListadoComponent } from './preferente-listado/preferente-listado.component';
import { PreferenteDatosComponent } from './preferente-datos/preferente-datos.component';
import { PreferenteTelefonosComponent } from './preferente-telefonos/preferente-telefonos.component';
import { PreferenteUbigeoComponent } from './preferente-ubigeo/preferente-ubigeo.component';
import { PreferenteZonaCorporalComponent } from './preferente-zona-corporal/preferente-zona-corporal.component';
import { PreferenteAsignarComponent } from './preferente-asignar/preferente-asignar.component';
import { PreferenteObservacionComponent } from './preferente-observacion/preferente-observacion.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { PreferenteTablaComponent } from './preferente-tabla/preferente-tabla.component';
import { SafeHtmlPipe } from '../../shared/pipe/safe-html.pipe';
import { TagInputModule } from 'ngx-chips';
import { PreferenteClienteComponent } from './preferente-cliente/preferente-cliente.component';
import localeEs from '@angular/common/locales/es-PE';
import { PreferenteAtencionComponent } from './preferente-atencion/preferente-atencion.component';
import { CellMaskDirectiveModule } from '../../shared/directive/cell-mask.directive';
import { NgxSpinnerModule } from 'ngx-spinner';
import {MatListModule} from "@angular/material/list";
import {MatBottomSheetModule} from "@angular/material/bottom-sheet";
import {DragDropModule} from "@angular/cdk/drag-drop";
import {MatIconModule} from "@angular/material/icon";
import {PreferenteAsignarOperadorComponent} from "./preferente-asignar-operador/preferente-asignar-operador.component";

registerLocaleData(localeEs, 'es');

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PreferenteRoutingModule,
    SharedModule,
    DataTablesModule,
    MatInputModule,
    MatButtonModule,
    NgbTooltipModule,
    TagInputModule,
    CellMaskDirectiveModule,
    NgxSpinnerModule,

    MatListModule,
    MatBottomSheetModule,
    DragDropModule,
    MatButtonModule,
    MatIconModule
  ],
  declarations: [
    PreferenteListadoComponent,
    PreferenteDatosComponent,
    PreferenteTelefonosComponent,
    PreferenteUbigeoComponent,
    PreferenteZonaCorporalComponent,
    PreferenteAsignarComponent,
    PreferenteObservacionComponent,
    PreferenteTablaComponent,
    PreferenteClienteComponent,
    SafeHtmlPipe,
    PreferenteAtencionComponent,
    PreferenteAsignarOperadorComponent
  ],
  exports: [
    PreferenteUbigeoComponent
  ],
  providers: [ { provide: LOCALE_ID, useValue: 'es' } ]
})
export class PreferenteModule { }
