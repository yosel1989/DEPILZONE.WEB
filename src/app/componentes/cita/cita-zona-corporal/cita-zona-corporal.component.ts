import {AfterViewInit, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import { NgbModalRef, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { zonashorarios } from 'src/app/shared/models/zonashorarios';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { PromocionZonaService } from '../../../shared/services/promocionZona.services';
import {CitaImportClass, ZonaCorporalClass} from 'src/app/shared/models/cita';
import { Router } from '@angular/router';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { Usuario } from '../../../shared/models/usuario';
import { AccionCita } from 'src/app/shared/enumeracion/enums';
import {ZonaCorporalService} from "../../../shared/services/zona-corporal.service";
import { Zona } from 'src/app/shared/models/zonas';

@Component({
  selector: 'app-cita-zona-corporal',
  templateUrl: './cita-zona-corporal.component.html',
  styleUrls: ['./cita-zona-corporal.component.scss']
})
export class CitaZonaCorporalComponent implements OnInit, AfterViewInit {
  @Input() modal: NgbModalRef;
  @Input() errorHorario: boolean;
  @Input() maestroZonasCorporales: any;
  @Input() datosCita: CitaImportClass;
  @Output() pintarAgenda = new EventEmitter<any>();
  @Input() idServicio: number = 0;
  @Input() servicio: string = '';


  //Variables Dual List
  format: any = { add: 'Añadir', remove: 'Eliminar', all: 'Todos', none: 'Ninguno', direction: 'left-to-right', draggable: true, locale: 'es-PE' };
  disabled = false;
  keepSorted = true;
  source: Array<any>;
  confirmed: Array<any>;
  key: string;
  display: any;
  filter = true;

  horaTermino: Date;
  zonasSeleccionadas: ZonaCorporalClass[] = [];
  promocionesPorZonas = [];
  horariofinal= null;
  zonahorarios = new zonashorarios('', '', 0);
  formatoHoraInicio = 'HH:mm';
  formatoFecha = 'dd-MM-yyyy';
  usuarioActual: Usuario

  zonas: Zona[] = [];

  constructor(
    public parserFormatter: NgbDateParserFormatter,
    private utilsService: UtilsService,
    private promocionZonaService: PromocionZonaService,
    private usuarioService: UsuarioService,
    private api: ZonaCorporalService
  ) { }

  ngOnInit(): void {

    // console.log('zonas corporales', this.maestroZonasCorporales);
    // console.log('zonas', this.zonas);
    // console.log('zonas', this.zonas);

    this.usuarioActual = this.usuarioService.UsuarioActual;

    this.listarZonas(true);

    //Si ya existe datos obtener
    //this.maestroZonasCorporales = JSON.parse(JSON.stringify(this.maestroZonasCorporales));
    // this.maestroZonasCorporales.forEach(x => {
    //   x['pagoWeb'] = true;
    //   x['retraso'] = true;
    // });
    // this.maestroZonasCorporales = JSON.parse(JSON.stringify(this.maestroZonasCorporales));
    // this.doResetnew();

  }

  ngAfterViewInit(): void {
    // this.maestroZonasCorporales = JSON.parse(JSON.stringify(this.zonas));
    // this.doResetnew();
  }

  cerrarModal(): void {
    this.modal.close();
  }
  doResetnew() {
    this.maestroZonasCorporales.forEach(element => {
      element.idPromocion = 0;
      element.precio = 0;
      element.idZona = element.id;
      delete element.id;
    });

    this.zonasSeleccionadas = [];

    if(this.datosCita.accionCita == AccionCita.VER) {
      this.disabled = false;
    }

    let duracionTemp = 0;
    this.horaTermino = this.datosCita.horaInicio;
    if(this.datosCita.zonasCorporales != undefined) {


      this.datosCita.zonasCorporales.forEach(
        (e: any) => {
          this.zonasSeleccionadas.push(this.maestroZonasCorporales.find(m => m.idZona == e.idZona))
          duracionTemp = duracionTemp + parseInt(e.duracion, 10);
        }
      );
      this.zonahorarios.duracion = duracionTemp;
      this.horaTermino = this.utilsService.sumarMinutosAsDate(this.datosCita.horaInicio, this.zonahorarios.duracion);
    }

    this.key = 'idZona';
    this.display = this.stationLabel;
    this.keepSorted = true;
    this.source = this.maestroZonasCorporales;
    this.confirmed = this.zonasSeleccionadas;

    //Estilo del dual List
    // $('.record-picker').addClass('fuente');
    $('[name=addBtn]').addClass('btn-sm');
    $('[name=removeBtn]').addClass('btn-sm');
    // $('[name=filterSource]').css({"height": "20px"});
    // $('[name=filterDestination]').addClass('btn-sm');
    $('.button-bar button').addClass('btn-sm');
    $('.button-bar button').css({'margin': '0', 'display': 'none'});
    $('.pull-right').addClass('btn-danger');
  }
  stationLabel(resp) {
    return resp.descripcion + ' - (' + resp.duracion + ' min.)';
  }

  // onSubmit confirmar zonas seleccionadas
  confirmarZonasCorporales(): void{

    if(this.errorHorario) {
      this.utilsService.mostrarToast('Existe cruce de horario por favor verifique', 'info');
      return;
    }
    //VALIDAR QUE TENGA ZONAS SELECCIONADAS
    if(this.zonasSeleccionadas.length == 0){
      this.utilsService.mostrarToast('Seleccione al menos una zona corporal', 'info');
      return;
    }

    //OBTENER LAS PROMOCIONES VINCULADAS A LAS ZONAS SELECCIONADAS
    const idsZonasCorporales = this.zonasSeleccionadas.map(t => t.idZona).join(',');
    this.promocionZonaService.obtenerByZonasCorporales(idsZonasCorporales).subscribe(
      (resultado: any[]) => {

        console.log('promociones',resultado);

        // console.log('Promociones por zonas', resultado);

        this.promocionesPorZonas = resultado;

         //guardar los datos preexistentes
        const citaZonasAnteriorTemp = this.datosCita.zonasCorporales;

        // console.log('zonasanteriores', citaZonasAnteriorTemp);
        // console.log('zonasseleccionadas', this.zonasSeleccionadas);

        //Asignar las promociones existentes a cada zona seleccionada
        this.zonasSeleccionadas.forEach( (zonaCorporal, index) => {
          // console.log( 'promocioneszonas',zonaCorporal.idZona,this.promocionesPorZonas.filter( p => p.idZona == zonaCorporal.idZona) );
          zonaCorporal.promociones = this.promocionesPorZonas.filter( p =>  p.idZona == zonaCorporal.idZona);
        });

        //console.log('zonasactualizadas',this.zonasSeleccionadas);

        //Asignar la promocion asignada pero que ya no se encuentra activada
        this.zonasSeleccionadas.forEach( (zonaActual) => {
            if(!citaZonasAnteriorTemp){return;}
            const zonaAnterior = citaZonasAnteriorTemp.find( (zona) => zona.idZona === zonaActual.idZona );
            if ( !zonaAnterior ){
              return;
            }
            const promocionAnterior = zonaAnterior.promociones.find( (promocion) => promocion.idPromocionPrecio === zonaAnterior.idPromocionPrecio );
            // Verificar si existe en la nueva lista
            const buscarPromocion = zonaActual.promociones.find( (promocion) => promocion.idPromocionPrecio === zonaAnterior.idPromocionPrecio);
            // Si no se encuentra, agregarlo
            if(!buscarPromocion){
              zonaActual.promociones.push(promocionAnterior);
            }
        });

        // console.log('zonas con promociones actualizadas',this.zonasSeleccionadas);
        this.datosCita.zonasCorporales = this.zonasSeleccionadas;

        this.actualizarZonasSeleccionadas(citaZonasAnteriorTemp);

        this.modal.close();
      },
      (error: any) => {
        console.log('Error al obteler las promociones por zonas corporales', error);
        this.utilsService.mostrarToast('Error al procesar la información, intente mas tarde o consulte con soporte técnico', 'info');
      }
    );
  }
  actualizarZonasSeleccionadas(citaZonasAnteriorTemp): void {

    // console.log('zonas con promociones anteriores', citaZonasAnteriorTemp);

    //setear los usuarios agendados nuevamente
    for(var i = 0; i < this.datosCita.zonasCorporales.length; i++) {
      let usuarioAgendadoTemp;
      let idUsuarioAgendadoTemp;
      let idPromocionPrecioSelecTemp;
      let precioTemp;
      let sesionTemp;

      let pagoWeb = false;
      let retroTratam = false;
      let precioDescuento = 0;

      if(citaZonasAnteriorTemp == null) {
        // nueva cita nunca tendra usuario agendado, asignar el usuario actual
        idUsuarioAgendadoTemp = this.usuarioActual.idUsuario;
        usuarioAgendadoTemp = this.usuarioActual.nombre;
        precioTemp = 0;
        sesionTemp = 1;
      } else {
        // datos existentes, buscar en lista temporal
        const zonaTemp = citaZonasAnteriorTemp.find(iz => iz.idZona == this.datosCita.zonasCorporales[i].idZona);
        if(zonaTemp == undefined){
          // en caso si se agrego nueva zonasCorporales
          usuarioAgendadoTemp = this.usuarioActual.nombre;
          idUsuarioAgendadoTemp = this.usuarioActual.idUsuario;
          precioTemp = 0;
          sesionTemp = 1;
        } else {
          usuarioAgendadoTemp = zonaTemp.usuarioAgendado;
          idUsuarioAgendadoTemp = zonaTemp.idUsuarioAgendado;
          idPromocionPrecioSelecTemp =  zonaTemp.idPromocionPrecio;
          precioTemp =  zonaTemp.precio;
          sesionTemp = zonaTemp.sesion;
          pagoWeb = zonaTemp.pagoWeb;
          retroTratam = zonaTemp.retroTratam;
          precioDescuento = zonaTemp.precioDescuento;
        }
      }

      this.datosCita.zonasCorporales[i].idUsuarioAgendado = (idUsuarioAgendadoTemp == undefined) ? this.usuarioActual.idUsuario : idUsuarioAgendadoTemp;
      this.datosCita.zonasCorporales[i].idUsuarioAgendadoStr = this.datosCita.zonasCorporales[i].idUsuarioAgendado.toString();
      this.datosCita.zonasCorporales[i].idPromocionPrecio = idPromocionPrecioSelecTemp;
      this.datosCita.zonasCorporales[i].usuarioAgendado = usuarioAgendadoTemp;
      this.datosCita.zonasCorporales[i].precio = precioTemp;
      this.datosCita.zonasCorporales[i].sesion = sesionTemp;
      this.datosCita.zonasCorporales[i].pagoWeb = pagoWeb;
      this.datosCita.zonasCorporales[i].retroTratam = retroTratam;
      this.datosCita.zonasCorporales[i].precioDescuento = precioDescuento;
    }
    this.datosCita.horaTermino = this.horaTermino;
    this.datosCita.duracion = this.zonahorarios.duracion;
    this.datosCita.modificado = true;

    // console.log('Datos zonas corporales actualizados', this.datosCita.zonasCorporales);
  }

  confirmarZonaCorporal(destinationData){
    // Seleccionar zonas trigger ( Añadir, Eliminar )
    if (destinationData.length > 0) {
      // console.log('destinationData', destinationData);
      // console.log('citasConfirmadas', this.confirmed);
      this.zonasSeleccionadas = this.confirmed;
      this.zonahorarios.duracion = destinationData.reduce((accumulator, currentValue) => accumulator + currentValue.duracion, 0);
      this.horaTermino = this.utilsService.sumarMinutosAsDate(this.datosCita.horaInicio, this.zonahorarios.duracion);

      // permite pintar la agenda con las horas seleccionada a traves de un evento
      const pintarAgendaPorSeleccionZC = {
        idCita: this.datosCita.idCita,
        idUsuario: this.usuarioActual.idUsuario,
        duracion: this.zonahorarios.duracion,
        horaInicio: this.datosCita.horaInicio,
        minutoInicio: this.utilsService.totalDeMinutos(this.datosCita.horaInicio),
        minutoTermino: this.utilsService.totalDeMinutos(this.datosCita.horaInicio) + this.zonahorarios.duracion
      };
      this.pintarAgenda.emit(pintarAgendaPorSeleccionZC);
    } else {
      this.zonasSeleccionadas = [];
      this.zonahorarios.duracion = 0;
      this.horaTermino = this.datosCita.horaInicio;
    }
  }

  // data
  listarZonas( init = false ): void{
    this.api.obtenerListadoPorServicio(this.idServicio).subscribe(res => {
      this.zonas = res;
      if(init){
        this.maestroZonasCorporales = this.zonas;
      }
      this.doResetnew();
    }, error => {
      console.log(error);
    })
  }
}
