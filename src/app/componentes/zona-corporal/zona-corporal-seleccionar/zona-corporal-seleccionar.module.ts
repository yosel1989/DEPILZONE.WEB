import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ZonaCorporalSeleccionarRoutingModule } from './zona-corporal-seleccionar-routing.module';
import { ZonaCorporalSeleccionarComponent } from './zona-corporal-seleccionar.component';
import { SharedModule } from '../../../theme/shared/shared.module';
import { FilterTextPipe } from '../../../shared/pipe/filter-text.pipe';

@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        SharedModule,
        NgbTooltipModule,
        NgxSpinnerModule,
        ZonaCorporalSeleccionarRoutingModule
    ],
    declarations: [
        ZonaCorporalSeleccionarComponent,
        FilterTextPipe
    ],
    exports: [
        ZonaCorporalSeleccionarComponent
    ]
})
export class ZonaCorporalSeleccionarModule { }