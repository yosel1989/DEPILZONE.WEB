import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import {NgxSpinnerModule} from "ngx-spinner";
import {SharedModule} from "../../theme/shared/shared.module";
import {NgbDropdownModule, NgbTooltipModule} from "@ng-bootstrap/ng-bootstrap";
import {MatRippleModule} from "@angular/material/core";
import {FontawesomeSvgModule} from "../../componentes/fontawesome-svg/fontawesome-svg.module";
import {ReactiveFormsModule} from "@angular/forms";
import {AgendarCronogramaCorporal360Component} from "./agendar-cronograma-corporal360.component";
import {AgendarCronogramaCorporal360RoutingModule} from "./agendar-cronograma-corporal360-routing.module";
import {Ng2FlatpickrModule} from "ng2-flatpickr";
import {
  TblCronogramaCorporal360Module
} from "../../componentes/tables/tbl-cronograma-corporal360/tbl-cronograma-corporal360.module";


@NgModule({
  declarations: [AgendarCronogramaCorporal360Component],
  imports: [
    CommonModule,
    AgendarCronogramaCorporal360RoutingModule,
    NgxSpinnerModule,
    SharedModule,
    NgbTooltipModule,
    MatRippleModule,
    FontawesomeSvgModule,
    ReactiveFormsModule,
    NgbDropdownModule,
    Ng2FlatpickrModule,
    TblCronogramaCorporal360Module
  ],
  exports: [AgendarCronogramaCorporal360Component],
  providers: [],
  bootstrap: [AgendarCronogramaCorporal360Component]
})
export class AgendarCronogramaCorporal360Module { }
