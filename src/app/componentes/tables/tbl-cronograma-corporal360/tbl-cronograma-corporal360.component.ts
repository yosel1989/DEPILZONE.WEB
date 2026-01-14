import {Component, Input, OnDestroy, OnInit} from '@angular/core';

import Swal from "sweetalert2";
import {BoxWeek} from "../../../shared/models/box";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {UtilsService} from "../../../shared/services/funciones/utils.service";
import {CronogramaSemana, CitaDetalle} from "../../../shared/models/corporal-360/Cita";
import { MdlCronogramaCitaComponent } from '../../modals/mdl-cronograma-cita/mdl-cronograma-cita.component';
import {UsuarioService} from "../../../shared/services/usuario.service";

@Component({
  selector: 'app-tbl-cronograma-corporal360',
  templateUrl: './tbl-cronograma-corporal360.component.html',
  styleUrls: ['./tbl-cronograma-corporal360.component.scss']
})
export class TblCronogramaCorporal360Component implements OnInit, OnDestroy {

  @Input() IdCliente: number = 0;
  @Input() IdSede: number = 0;
  @Input() IdServicio: number = 0;
  @Input() IdGenero: number = 0;
  @Input() IdZona: number = 0;
  @Input() Sedes: any[] = [];


  /****************/
  weeks: BoxWeek[][] = [];
  semanas: CronogramaSemana[] = [];


  constructor(
    private modalService: NgbModal,
    private utilService: UtilsService,
    private usuarioService: UsuarioService
  ) {
  }

  ngOnInit(): void {

  }

  ngOnDestroy(): void {

  }

  // form

  // data


  /*****************************/
  // addWeek(fechaDesde: Date, fechaHasta: Date): void{
  //
  //   this.submittedWeek = true;
  //   if(this.frmRange.invalid){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'Debe seleccionar el rango de fecha'
  //     });
  //     return;
  //   }
  //
  //   const fechaDesde = new Date(this.datePipe.transform(this.fw.fechaDesde.value,'short'));
  //   const fechaHasta = new Date(this.datePipe.transform(this.fw.fechaHasta.value,'short'));
  //
  //   if(fechaDesde.getDay() !== 1){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana debe comenzar con un día Lunes'
  //     });
  //     return;
  //   }
  //
  //   if(fechaHasta.getDay() !== 0){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana debe terminar con un día Domingo'
  //     });
  //     return;
  //   }
  //
  //   const lastDate = new Date(fechaDesde.setDate(fechaDesde.getDate() + 6));
  //   if( this.datePipe.transform(lastDate, 'yyyy-MM-dd') !== this.datePipe.transform(fechaHasta, 'yyyy-MM-dd') ){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'Los días deben ser de la misma semana'
  //     });
  //     return;
  //   }
  //
  //
  //   // Verificar si ya existe la semana seleccionada
  //   const encontrado = this.weeks.length ?  this.weeks.find((x: BoxWeek[]) => this.datePipe.transform(x[0].date, 'yyyy-MM-dd') === this.datePipe.transform(this.fw.fechaDesde.value, 'yyyy-MM-dd') ) : null;
  //   console.log(encontrado);
  //   if(encontrado){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana ya se encuentra registrada'
  //     });
  //     return;
  //   }
  //
  //   // console.log(this.datePipe.transform(this.fw.fechaDesde.value,'full'), this.datePipe.transform(this.fw.fechaHasta.value,'full'));
  //
  //   const week : BoxWeek[] = [];
  //   let loop = new Date(this.datePipe.transform(this.fw.fechaDesde.value,'short'));
  //   while (loop <= new Date(this.datePipe.transform(this.fw.fechaHasta.value,'short'))) {
  //
  //     // console.log(loop);
  //     const day = new BoxWeek();
  //     day.date = new Date(loop);
  //     week.push(day);
  //     let newDate = loop.setDate(loop.getDate() + 1);
  //     loop = new Date(newDate);
  //
  //   }
  //   this.weeks.push(week);
  //
  //   // console.log(this.weeks);
  //
  //   dropdownWeek.hide();
  //
  // }
  pushWeek(week: BoxWeek[]): void{
    this.semanas.push({inicio: week[0].date, fin: week[week.length-1].date});
    this.weeks.push(week);
    this.weeks.sort((a,b) => a[0].date.getTime() - b[0].date.getTime());
    // console.log(this.semanas);
  }
  trashWeek(index: number): void{
    Swal.fire({
      title: `Eliminar semana #${index+1}`,
      text: 'Desea eliminar la semana seleccionada?',
      icon: 'question',
      buttonsStyling: false,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      showCancelButton: true,
      customClass: {
        confirmButton: 'btn btn-primary',
        cancelButton: 'btn btn-secondary',
      }
    }).then( (result) => {
      if (result.value) {
        this.weeks = this.weeks.filter((_, i) => i !== index);
        this.semanas = this.semanas.filter((_, i) => i !== index);
        this.weeks = this.weeks.sort((a,b) => a[0].date.getTime() - b[0].date.getTime());
        console.log(this.weeks, this.semanas);
      }
    });
  }
  onSelectSchedule(fecha: Date): void{

    if(!parseInt(this.IdZona.toString(), 10)){
      this.utilService.mostrarToast('Seleccionar la zona','warning');
      return;
    }else if(!parseInt(this.IdServicio.toString(), 10)){
      this.utilService.mostrarToast('Seleccionar el servicio','warning');
      return;
    }else if(!parseInt(this.IdSede.toString(), 10)){
      this.utilService.mostrarToast('Seleccionar la sede','warning');
      return;
    }

    const modal = this.modalService.open(MdlCronogramaCitaComponent, {size: 'fullscreen', windowClass: 'smodal popins fullscreen', keyboard: false, });
    modal.componentInstance.IdCliente = this.IdCliente;
    modal.componentInstance.IdServicio = this.IdServicio;
    modal.componentInstance.IdGenero = this.IdGenero;
    modal.componentInstance.IdZona = this.IdZona;
    modal.componentInstance.IdSede = this.IdSede;
    modal.componentInstance.Fecha = fecha;
    modal.componentInstance.Sedes = this.Sedes;

    const detalles: CitaDetalle[] = [];
    const detalle = new CitaDetalle();
    detalle.idZona = parseInt(this.IdZona.toString(), 10);
    detalle.idUsuarioAgendado = this.usuarioService.UsuarioActual.idUsuario;
    detalle.usuarioAgendado = this.usuarioService.UsuarioActual.nombre;
    detalles.push(detalle);

    modal.componentInstance.Detalles = detalles;
  }

}
