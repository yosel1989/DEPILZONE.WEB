import { NgModule,Renderer2 } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../theme/shared/shared.module';
import { DataTablesModule } from 'angular-datatables'
import { ZonaCorporalRoutingModule } from './zona-corporal-routing.module';
import { ZonaCorporalListadoComponent } from '../zona-corporal-listado/zona-corporal-listado.component';
import { ZonaCorporalDatosComponent } from '../zona-corporal-datos/zona-corporal-datos.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ZonaCorporalHijoComponent } from '../zona-corporal-hijo/zona-corporal-hijo.component';
import { TagInputModule } from 'ngx-chips';
import { NgxSpinnerModule } from 'ngx-spinner';
import {NumbersOnly} from "../../../shared/directive/number-only.directive";
import {NgSelect2Module} from "ng-select2";
import {ZonaCorporalSubZonasComponent} from "../zona-corporal-sub-zonas/zona-corporal-sub-zonas.component";
import {MatListModule} from "@angular/material/list";
import {MatBottomSheetModule} from "@angular/material/bottom-sheet";
import {DragDropModule} from "@angular/cdk/drag-drop";
import {MatButtonModule} from "@angular/material/button";
import {MatIconModule} from "@angular/material/icon";

@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ZonaCorporalRoutingModule,
        SharedModule,
        DataTablesModule,
        NgbTooltipModule,
        TagInputModule,
        NgxSpinnerModule,
        NgSelect2Module,

        MatListModule,
        MatBottomSheetModule,
        DragDropModule,
        MatButtonModule,
        MatIconModule
    ],
    declarations: [
        ZonaCorporalListadoComponent,
        ZonaCorporalDatosComponent,
        ZonaCorporalHijoComponent,
        ZonaCorporalSubZonasComponent
    ],
  providers:[]
})
export class ZonaCorporalModule { }
