import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {ReactiveFormsModule} from "@angular/forms";
import {MatRippleModule} from "@angular/material/core";
import {NgbTooltipModule} from "@ng-bootstrap/ng-bootstrap";
import {SubmdlSeleccionarHoraComponent} from "./submdl-seleccionar-hora.component";
import {GroupButtonModule} from "../../../group-button/group-button.module";
import {InputDialerModule} from "../../../input-dialer/input-dialer.module";
import {FontawesomeSvgModule} from "../../../fontawesome-svg/fontawesome-svg.module";


@NgModule({
  declarations: [
    SubmdlSeleccionarHoraComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatRippleModule,
    NgbTooltipModule,
    InputDialerModule,
    FontawesomeSvgModule
  ],
  exports: [SubmdlSeleccionarHoraComponent],
  providers: [],
  bootstrap: [SubmdlSeleccionarHoraComponent]
})
export class SubmdlSeleccionarHoraModule { }
