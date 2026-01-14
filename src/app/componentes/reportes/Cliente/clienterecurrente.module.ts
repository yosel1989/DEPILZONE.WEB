import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../theme/shared/shared.module';
import { DataTablesModule } from 'angular-datatables';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ClienterecurrenteComponent } from './clienterecurrente.component';

import { ClienteRecurrenteRoutingModule } from './clienterecurrente-routing.module';
import {ChartModule} from 'angular2-chartjs';
import {MorrisJsModule} from 'angular-morris-js';

import {NgxPrintModule} from 'ngx-print';

@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        SharedModule,
        DataTablesModule, 
        FormsModule,
        IonicModule,
        ClienteRecurrenteRoutingModule,
        ChartModule,
        NgbTooltipModule,
        NgxPrintModule,
        MorrisJsModule
    ],
    declarations: [ClienterecurrenteComponent ]
})
export class ClienteRecurrenteModule { }