import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DataTablesModule } from 'angular-datatables';
import { SharedModule } from '../../../theme/shared/shared.module';
import { CitaListadoComponent } from './cita-listado.component';
import { CitaListadoRoutingModule } from './cita-listado-routing.module';
import { CitaRegistroModule } from '../cita-registro/cita-registro.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import {NgxPrintModule} from 'ngx-print';
import { TicketModule } from '../../ticket/ticket.module';
import { CitaItemListadoComponent } from './cita-item-listado/cita-item-listado.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { CitaHistoriasComponent } from './cita-historias/cita-historias.component';
import {StickyClassDirectiveModule} from "../../../shared/directive/sticky-class.directive";
import {MatListModule} from "@angular/material/list";
import {MatBottomSheetModule} from "@angular/material/bottom-sheet";
import {DragDropModule} from '@angular/cdk/drag-drop';
import {MatButtonModule} from "@angular/material/Button";
import {MatIconModule} from "@angular/material/icon";

@NgModule({
    imports: [CommonModule,
        ReactiveFormsModule,
        CitaListadoRoutingModule,
        SharedModule,
        DataTablesModule,
        FormsModule,
        NgxPrintModule,
        CitaRegistroModule,
        NgbTooltipModule,
        TicketModule,
        NgxSpinnerModule,
        StickyClassDirectiveModule,

        MatListModule,
        MatBottomSheetModule,
        DragDropModule,
        MatButtonModule,
        MatIconModule
    ],
    declarations: [
        CitaListadoComponent,
        CitaItemListadoComponent,
        CitaHistoriasComponent
    ]
})
export class CitaListadoModule {}
