import {AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, TemplateRef, ViewChild, ElementRef} from '@angular/core';
import {CitaService} from '../../../shared/services/cita.service';
import {UsuarioService} from '../../../shared/services/usuario.service';
import {UtilsService} from '../../../shared/services/funciones/utils.service';
import {FormBuilder, FormGroup, Validators, FormControl} from '@angular/forms';
import {NgbModal, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import localeEs from '@angular/common/locales/es-PE';
import {registerLocaleData} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {ImportExportDataService} from '../../../shared/services/import-export-data.service';
import {Usuario} from 'src/app/shared/models/usuario';
import {CitaDetalle, CitaImportClass, CitaMaquina, ZonaCorporalClass} from 'src/app/shared/models/cita';
import {ClienteImportClass} from 'src/app/shared/models/cliente';
import {ClienteService} from '../../../shared/services/cliente.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {AccionCita, TipoPerfil} from 'src/app/shared/enumeracion/enums';
import {CitaEstado} from '../../../shared/enumeracion/enums';
import {CurrencyMaskInputMode} from 'ngx-currency';
import {LocalStorageService} from "../../../shared/services/local-storage.service";
import { Subscription } from 'rxjs';
import {CitaDetalleService} from "../../../shared/services/cita-detalle.service";
import {MatBottomSheet} from "@angular/material/bottom-sheet";

import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import {ParametroSistemaService} from "../../../shared/services/parametro-sistema.service";
import {PerfectScrollbarComponent} from 'ngx-perfect-scrollbar';
import {CitaMedicion} from "../../../shared/models/CitaMedicion";
import {CitaMedicionService} from "../../../shared/services/cita-medicion.service";
import {EvolucionTratamientoService} from "../../../shared/services/evolucion-tratamiento.service";
import {EvolucionTratamiento, EvolucionTratamientoZona} from "../../../shared/models/evolucion-tratamiento";
import {MedioContactoService} from "../../../shared/services/medio-contacto.service";
import {DescuentoService} from "../../../shared/services/descuento.service";
import { Descuento } from 'src/app/shared/models/descuento';
import {MdlFechaCitaAsignadaComponent} from "../../modals/mdl-fecha-cita-asignada/mdl-fecha-cita-asignada.component";
import { ServicioService } from 'src/app/shared/services/servicio.service';
import { Servicio } from 'src/app/shared/models/servicio';
pdfMake.vfs = pdfFonts.pdfMake.vfs;

declare const $: any;

@Component({
  selector: 'app-cita-registro',
  templateUrl: 'cita-registro.component.html',
  styleUrls: ['./cita-registro.component.scss']
})
export class CitaRegistroComponent implements OnInit, AfterViewInit, OnDestroy {
  CitaEstado = CitaEstado;

  @Input() modal: NgbModalRef;
  mostrarNotas: EventEmitter<any[]> = new EventEmitter<any[]>();
  mostrarAvisos: EventEmitter<any[]> = new EventEmitter<any[]>();
  mostrarDetalles: EventEmitter<any[]> = new EventEmitter<any[]>();

  options = { prefix: 'S/ ', thousands: '', decimal: '.', inputMode: CurrencyMaskInputMode.NATURAL }

  frmNotas: FormGroup;
  frmAvisos: FormGroup;
  frmDetalles: FormGroup;

  maestroUsuarios= [];
  maestroUsuariosEspecialistas = [];
  maestroTipoCita = [];
  maestroTipoCliente = [];
  maestroSedes = [];
  maestroZonasCorporales = [];
  maestroMaquinaSedes = [];
  maestroMedioContacto = [];

  promocionesPorZonaCorporal = []
  usuarioActual: Usuario;

  // modales
  modalCitaCuponAplicaRef: NgbModalRef;
  modalCitaHorarioRef: NgbModalRef;
  modalCitaHistorialRef: NgbModalRef;
  modalUsuarioSeleccionRef: NgbModalRef;
  modalCitaEstadoRef: NgbModalRef;
  modalHistoriaClinicaRef: NgbModalRef;
  modalCitaMedicionRef: NgbModalRef;

  citaActualizaCondicionEstado: CitaEstado;
  datosCitaCondicion: any;

  sede = null;
  // zCorporalesCadena = '';
  formatoFecha = 'dd-MM-yyyy';
  formatoFechaHora = 'dd-MM-yyyy HH:mm';
  formatoHora = 'HH:mm';
  cita = new CitaImportClass();
  idPromocionPrecio = 0;
  sesionesZona = 1;
  valorPromocionElegida: number[] = [];
  valorUsuarioElegido: number[] = [];
  precioPromocionZona: any[] = [];

  titulo: string = '';
  titulo2: string = '';
  colorFuente: string = '#fff';
  cboPromocionDeshabilitado: Boolean = false;

  idPerfilBuscarUsuario: string = '';
  idZonaSeleccion: number = 0;

  totalDuracion: number = 0;
  totalPrecio: number = 0.00;
  precioNeto: number = 0;
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  mostrarCtrlAtendidoPor = false;
  esConfirmada = false;

  zonasCorporales: ZonaCorporalClass[] = [];

  // Historia clinica
  ldEvolucionTratamiento = false;
  sbcHistoriaClinica: Subscription;
  evolucionTratamiento: EvolucionTratamiento = null;
  sbcParametroSistemaCabeceraPagina: Subscription;
  sbcParametroSistemaPiePagina: Subscription;
  cabeceraPagina: string = null;
  piePagina: string = null;

  // Detalles de la cita
  ldCollectionDetalleCita = true;
  sbcCollectionCitaDetalle: Subscription;
  collectionCitaDetalle: CitaDetalle[] = [];

  // Cita Opciones
  AccionesCita = {
    ATENDER : false,
    EDITAR : false,
    VER : false,
    NUEVA : false,
    SIGUIENTE : false,
    CONFIRMAR: false
  };
  tipoPerfil = TipoPerfil;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  // notas,avisos,detalles
  @ViewChild('scrollDetalle') scrollDetalle: PerfectScrollbarComponent;
  @ViewChild('scrollAviso') scrollAviso: PerfectScrollbarComponent;
  @ViewChild('scrollNota') scrollNota: PerfectScrollbarComponent;

  // Medicion cita
  tipoMedicion = 0;
  sbcMedicionSatisfaccion: Subscription;
  sbcMedicionEfectividad: Subscription;
  citaSatisfaccion: CitaMedicion | null = null;
  citaEfectividad: CitaMedicion | null = null;
  citaMedicion: CitaMedicion | null = null;

  // Evolución del tratamiento
  @ViewChild('modalOpcionesEvolucion') modalOpcionesEvolucion: any;
  @ViewChild('modalFotosEvolucion') modalFotosEvolucion: any;
  fotos: string[] = [];
  sbcObtenerFotosById: Subscription;
  ldObtenerFotosById = false;
  zonaEvolucionTratamiento: EvolucionTratamientoZona | null = null;
  carSubTitleEvolucion : string = "";


  editarEvolucion = false;

  // Subscriptions
  sbcMedioContacto: Subscription;
  idDescuento: FormControl;
  cuponDescuento: FormControl;
  descuentoAdicional: number = 0;
  idDescuentoZonas: string | null;

  // cupones
  collectionCupones: Descuento[] = [];
  sbcCollectionCupon: Subscription;


  accionCita: number = 0;

  servicios: Servicio[] = [];
  sbcServicios: Subscription;

  constructor(
    private citaService: CitaService,
    private formBuilder: FormBuilder,
    private usuarioservice:UsuarioService,
    private utilsService: UtilsService,
    private importExportDataService: ImportExportDataService,
    private usuarioService: UsuarioService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private clienteService: ClienteService,
    private spinner: NgxSpinnerService,
    private storageService: LocalStorageService,
    private descuentoService: DescuentoService,
    private evolucionTratamientoService: EvolucionTratamientoService,
    private citaDetalleService: CitaDetalleService,
    private bottomSheet: MatBottomSheet,
    private parametroSistemaService: ParametroSistemaService,
    private citaMedicionService: CitaMedicionService,
    private modalService: NgbModal,
    private medioContactoService: MedioContactoService,
    private servicioService: ServicioService
  ) {
    registerLocaleData(localeEs, 'es');
    this.idDescuento = new FormControl({value:0,disabled: true});
    this.cuponDescuento = new FormControl({value:null,disabled: true});
    this.idDescuentoZonas = "";
  }
  ngAfterViewInit(): void {
    this.estadoFormulario(this.cita.accionCita);
  }
  ngOnInit(): void {




    this.listarServicios();
    this.ocultarTodosBotones();
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.formulario();
    this.obtenerDatosPreliminares();
    this.obtenerDetalleCita();
    this.obtenerEvolucionTratamiento();
    this.obtenerPieyCabeceradePagina();

    this.citaMedicionSatisfaccion();
    this.citaMedicionEfectividad();
    this.listarMedioContacto();
    this.listarCupones();
  }
  ngOnDestroy(): void {
    this.sbcServicios?.unsubscribe();
    if(  this.modalCitaHorarioRef ){ this.modalCitaHorarioRef.close(); }
    if(  this.modalCitaHistorialRef ){ this.modalCitaHistorialRef.close(); }
    if(  this.modalUsuarioSeleccionRef ){ this.modalUsuarioSeleccionRef.close(); }
    if(  this.modalCitaEstadoRef ){ this.modalCitaEstadoRef.close(); }
    if(  this.modalHistoriaClinicaRef ){ this.modalHistoriaClinicaRef.close(); }
    if(  this.modalUsuarioSeleccionRef ){ this.modalUsuarioSeleccionRef.close(); }

    // Destroy subscription
    if( this.sbcHistoriaClinica ){ this.sbcHistoriaClinica.unsubscribe(); }
    if( this.sbcCollectionCitaDetalle ){ this.sbcCollectionCitaDetalle.unsubscribe(); }
    if( this.sbcMedioContacto ){ this.sbcMedioContacto.unsubscribe(); }
    if( this.sbcCollectionCupon ){ this.sbcCollectionCupon.unsubscribe(); }
  }

  obtenerDatosPreliminares(): void {
    this.spinner.show();
    this.citaService.obtenerDatosPreliminares().subscribe(
      resultado => {
        this.maestroTipoCita = resultado.citaTipos;
        this.maestroTipoCliente = resultado.clienteTipos;
        this.maestroSedes = resultado.sedes;
        this.maestroZonasCorporales = resultado.zonasCorporales;
        this.maestroMaquinaSedes = resultado.maquinaSedes;
        this.inicializarCargaDatosExistentes();
      },
      error => {
        console.log('Error al obtener los datos preliminares', error);
      }
    );
  }

  inicializarCargaDatosExistentes(): void {
    const parametro = this.activatedRoute.snapshot.params;
    const idCita = parseInt(parametro.id, 10);
    const idCliente = parseInt(parametro.idcliente, 10);
    const accionCita = parseInt(parametro.accion, 10);
    this.accionCita = parseInt(parametro.accion, 10);

    if(idCita === 0){ this.colorFuente = ''; }

    this.clienteService.obtenerById(idCliente).subscribe(
      clienteResult => {

        const cliente = new ClienteImportClass();
        cliente.id = clienteResult.id;
        cliente.nombresCompletos = clienteResult.nombres + ' ' + clienteResult.apellidos;
        cliente.numerosCelulares = clienteResult.celular1 + ' ' + clienteResult.celular2;
        cliente.documento = clienteResult.documento;
        cliente.seudonimo = clienteResult.seudonimo;
        cliente.idHistoriaClinica = clienteResult.idHistoriaClinica;

        this.cita.cliente = cliente;
        this.cita.accionCita = accionCita;

        if (idCita > 0) {
          this.citaService.obtenerById(idCita, true).subscribe(
            citaResult => {
              //console.log(citaResult);
              //console.log(citaResult);

              this.cita.idEstado = citaResult.idEstado;
              this.esConfirmada = citaResult.idEstado === 6;
              this.cita.idCita = idCita;
              this.cita.idSede = citaResult.idSede;
              this.cita.sede = citaResult.sede;
              this.cita.fecha = new Date(citaResult.fechaCita);
              this.cita.horaInicio = this.utilsService.horaStringToDate(citaResult.horaCita);
              this.cita.horaTermino = this.utilsService.sumarMinutosAsDate(this.cita.horaInicio, citaResult.duracion);
              this.cita.duracion = citaResult.duracion;
              this.cita.fechaRegistra = citaResult.fechaRegistra;
              this.cita.usuarioRegistra = citaResult.usuarioRegistra;
              this.cita.colorEstado = citaResult.colorEstado;
              this.cita.idUsuarioAsignado = citaResult.idUsuarioAsignado;
              this.cita.idCitaAsignacion = citaResult.idCitaAsignacion;
              this.cita.fechaConfirmacion = citaResult.fechaConfirmacion ? new Date(citaResult.fechaConfirmacion) : null;
              this.getCitaImport();
              this.spinner.hide();

              this.cita.maquina = new CitaMaquina(citaResult.maquina.id, citaResult.maquina.descripcion);

              /*if(citaResult.idEstado === CitaEstado.ATENDIDA){
                this.router.navigate([`Cita/${idCita}/1/${citaResult.idCliente}`]);
                return;
              }*/

            },
            error => { console.log('Error al consultar los datos de la cita', error); }
          );
        } else {
          this.getCitaImport();
          this.spinner.hide();
        }
      },
      error => { console.log('Error al consultar los datos del cliente', error); }
    );
  }

  getCitaImport(): void {
      this.estadoFormulario(this.cita.accionCita);
      if(this.cita.idCita > 0) {
        //Preguntar si los datos ya se estan manipulando o recien bien de la lista de cita con la opcion de reprogramacion - Buscar de la base de datos
          this.titulo ='CITA: ' + AccionCita[this.cita.accionCita] + ' (' + (this.cita.idCita) + ')';
          this.titulo2 = 'FECHA DE REGISTRO: ' +  this.utilsService.formato_FechaHoraUniversalSQL2(this.cita.fechaRegistra) + ' -  REGISTRADOR POR: ' + this.cita.usuarioRegistra ;

          if(this.cita.accionCita == AccionCita.EDITAR)
          {
            let esReprogramacion = true;
            if(this.cita.modificado == false) {
              this.citaService.obtenerById(this.cita.idCita, esReprogramacion).subscribe(
                (resultado: any) => {
                  this.cboPromocionDeshabilitado = true;
                  this.cita.idTipoCita = resultado.idTipoCita;
                  this.cita.idTipoCliente = resultado.idTipoCliente;
                  this.cita.otroMedioContacto = resultado.otroMedioContacto;
                  this.cita.idMedioContacto = resultado.idMedioContacto;
                  this.cita.idMaquina = resultado.idMaquina;
                  this.cita.citaMensajeAvisos = resultado.citaMensajeAvisos;
                  this.cita.citaMensajeNotas = resultado.citaMensajeNotas;
                  this.cita.citaMensajeDetalles = resultado.citaMensajeDetalles;
                  this.cita.zonasCorporales = resultado.zonasCorporales;
                  this.zonasCorporales = resultado.zonasCorporales;

                  // console.log('zonasCorporalesInicio', this.zonasCorporales);

                  this.cita.idUsuarioAtendidoPor = resultado.idUsuarioAtendidoPor;
                  this.cita.usuarioAtendidoPor = resultado.usuarioAtendidoPor;
                  this.cita.maquina = new CitaMaquina(resultado.maquina.id, resultado.maquina.descripcion);

                  this.cita.descuentoAplicaA = resultado.descuentoAplicaA;
                  this.cita.idDescuento = resultado.idDescuento;
                  this.cita.cuponDescuento = resultado.cuponDescuento;

                  this.cita.idServicio = resultado.idServicio ? parseInt(resultado.idServicio) : 0;


                  this.cuponDescuento.enable();
                  this.idDescuento.enable();
                  this.idDescuento.setValue(resultado.idDescuento);
                  this.cuponDescuento.setValue(resultado.cuponDescuento);
                  this.descuentoAdicional = this.collectionCupones.find( x => x.id )?.porcentaje;

                  this.calcularTotales();
                },
                (error: any) => console.log('Error al obtener la Cita', error)
              );
            } else {
              //Si no ha sido modificado
              this.calcularTotales();
            }
          }

          if( this.cita.accionCita == AccionCita.VER  || this.cita.accionCita == AccionCita.ATENDER || this.cita.accionCita == AccionCita.CONFIRMAR )
          {
            let esReprogramacion = false;
            if(this.cita.modificado == false) {
              this.citaService.obtenerById(this.cita.idCita, esReprogramacion).subscribe(
                (resultado: any) => {
                  this.esConfirmada = resultado.idEstado === 6;
                  this.cboPromocionDeshabilitado = true;
                  this.cita.idTipoCita = resultado.idTipoCita;
                  this.cita.idTipoCliente = resultado.idTipoCliente;
                  this.cita.idMaquina = resultado.idMaquina;
                  this.cita.otroMedioContacto = resultado.otroMedioContacto;
                  this.cita.idMedioContacto = resultado.idMedioContacto;
                  this.cita.citaMensajeAvisos = resultado.citaMensajeAvisos;
                  this.cita.citaMensajeNotas = resultado.citaMensajeNotas;
                  this.cita.citaMensajeDetalles = resultado.citaMensajeDetalles;
                  this.cita.zonasCorporales = resultado.zonasCorporales;
                  this.cita.idUsuarioAtendidoPor = resultado.idUsuarioAtendidoPor;
                  this.cita.usuarioAtendidoPor = resultado.usuarioAtendidoPor;
                  this.cita.maquina = new CitaMaquina(resultado.maquina.id, resultado.maquina.descripcion);

                  this.cita.descuentoAplicaA = resultado.descuentoAplicaA;
                  this.cita.cuponDescuento = resultado.cuponDescuento;


                  this.cita.idServicio = resultado.idServicio ? parseInt(resultado.idServicio) : 0;

                  this.idDescuento.setValue(resultado.idDescuento);
                  this.cuponDescuento.setValue(resultado.cuponDescuento);
                  this.descuentoAdicional = this.collectionCupones.find( x => x.id)?.porcentaje;

                  this.calcularTotales();
                },
                (error: any) => console.log('Error al obtener la Cita', error)
              );
            }
          }
      } else {
        //CITA NUEVA
        this.cita.accionCita = AccionCita.NUEVA;
        this.titulo = 'CITA: ' + AccionCita[AccionCita.NUEVA];
        this.consultarNotasCitaNueva(this.cita.cliente.id);
        this.calcularTotales();
      }
  }

  consultarNotasCitaNueva(idCliente: number): void {
    //verificar si hay notas, si no hay consultar en la base de datos
    if( this.cita.citaMensajeNotas.length == 0) {
      this.citaService.obtenerNotasEnCitaNueva(idCliente).subscribe(
        resultado => {
          this.cita.citaMensajeNotas = resultado;
        },
        error => {
          console.log('Error al consultar las notas del cliente', error);
        }
      );
    }
  }
  calcularTotales(): void {

    // CALCULAR EL MONTO TOTAL y DURACION TOTAL
    if(this.cita.zonasCorporales != null){

      const zonasCalculo = this.cita.zonasCorporales;

      this.totalPrecio = 0;
      zonasCalculo.forEach(x => {
        const precio = x.precioDescuento ? x.precioDescuento : x.precio;
        this.totalPrecio += precio;
      });

      //this.totalPrecio = zonasCalculo.reduce(function(tot, arr) { return tot + arr.precio; },0);
      this.precioNeto = this.totalPrecio;

      this.totalDuracion = zonasCalculo.reduce(function(tot, arr) { return tot + arr.duracion; },0);
    } else {
      this.totalPrecio = 0;
      this.precioNeto = 0;
      this.totalDuracion = 0;
    }
  }
  mostrarModalCuponAplica(modal: any) :void{
    const idDescuento = parseInt( this.idDescuento.value, 10);
    this.cita.idDescuento = idDescuento;

    if(!this.cita.zonasCorporales || !this.cita.zonasCorporales.length){
      this.utilsService.mostrarToast('Seleccionar zonas','warning');
      return;
    }

    if(!idDescuento){
      this.utilsService.mostrarToast('Seleccionar un descuento extra','warning');
      return;
    }

    this.modalCitaCuponAplicaRef = this.utilsService.abrirModal(modal, 'md');
    this.modalCitaCuponAplicaRef.result.then(()=>{
      this.actualizarDescuentos();
      this.calcularTotales();
    });

  }
  ocultarTodosBotones(): void {
    //Inicializa con todos los botones ocultos
    //$('#btnAtendido1, #btnGuardar1, #btnAnulada1, #btnPendiente1, #btnConfirmada1, #btnCancelada1, #buscarHorario1, #btnHistorial1, #btnProximaCita1, #btnSalir1').hide();
  }
  activarConfirmada(): void {
    this.esConfirmada = !this.esConfirmada;
  }
  estadoFormulario(accionCita: AccionCita): void {
    accionCita = Number(accionCita);
    this.AccionesCita = {
      ATENDER : false,
      EDITAR : false,
      VER : false,
      NUEVA : false,
      SIGUIENTE : false,
      CONFIRMAR: false
    };

    switch(accionCita) {
      case AccionCita.ATENDER: {
        this.AccionesCita.ATENDER = true;
        // $('#btnProximaCita1').show();
        this.mostrarCtrlAtendidoPor = true;
        break;
      }
      case AccionCita.EDITAR: {
        this.AccionesCita.EDITAR = true;
        break;
      }
      case AccionCita.VER: {
        this.AccionesCita.VER = true;
        //$(' #btnAnulada1, #btnCancelada1').show();
        //Cuando se ve una cita atendida
        if(this.cita.idEstado == CitaEstado.ATENDIDA){

          //$('#btnCancelada1').hide();
          //$('#btnAnulada1').hide();
          this.mostrarCtrlAtendidoPor = true;

        }
        break;
      }
      case AccionCita.NUEVA:
      case AccionCita.SIGUIENTE: {
        this.AccionesCita.NUEVA = true;
        this.AccionesCita.SIGUIENTE = true;
        break;
      }
      case AccionCita.CONFIRMAR: {
        this.AccionesCita.CONFIRMAR = true;
        //$('#btnCancelada1,  #btnAnulada1').show();
      }
    }
  }
  addNotasCita(): void{
    if (this.frmNotas.value.cita === '') { return; }
    this.cita.citaMensajeNotas.push({
        id: 0,
        idCita: this.cita.idCita,
        nota: this.frmNotas.value.nota.toUpperCase(),
        fechaRegistra: new Date(),
        idUsuario: this.usuarioservice.UsuarioActual.idUsuario,
        inicialesUsuario: this.usuarioservice.UsuarioActual.nombre.split(' ').map((inicial) => inicial[0]).join('')
      });
    this.frmNotas.patchValue({ nota: '' });
    this.mostrarNotas.emit(this.cita.citaMensajeNotas);
    this.scrollNota.directiveRef.update();
    this.scrollNota.directiveRef.scrollToTop(0,100);
  }
  addAvisosCita(): void{
    if (this.frmAvisos.value.aviso === '') { return; }
    this.cita.citaMensajeAvisos.push({
      id: 0,
      idCita: this.cita.idCita,
      aviso: this.frmAvisos.value.aviso.toUpperCase(),
      fechaRegistra: new Date(),
      idUsuario: this.usuarioservice.UsuarioActual.idUsuario,
      inicialesUsuario: this.usuarioservice.UsuarioActual.nombre.split(' ').map((inicial) => inicial[0]).join('')
    });
    this.frmAvisos.patchValue({ aviso: '' });
    this.mostrarAvisos.emit(this.cita.citaMensajeAvisos);
    this.scrollAviso.directiveRef.update();
    this.scrollAviso.directiveRef.scrollToTop(0,100);
  }
  addDetallesCita(): void{
    if (this.frmDetalles.value.detalle === '') { return; }
    this.cita.citaMensajeDetalles.push({
      id: 0,
      idCita: this.cita.idCita,
      detalle: this.frmDetalles.value.detalle.toUpperCase(),
      fechaRegistra: new Date(),
      idUsuario: this.usuarioservice.UsuarioActual.idUsuario,
      inicialesUsuario: this.usuarioservice.UsuarioActual.nombre.split(' ').map((inicial) => inicial[0]).join('')
    });
    this.frmDetalles.patchValue({ detalle: '' });
    this.scrollDetalle.directiveRef.update();
    this.scrollDetalle.directiveRef.scrollToTop(0,100);
  }
  delNotaCita(fecha: Date, nota: string): void{
    this.cita.citaMensajeNotas = this.cita.citaMensajeNotas.filter(item => item.fechaRegistra !== fecha &&  item.nota !== nota);
    this.mostrarNotas.emit(this.cita.citaMensajeNotas);
    this.scrollNota.directiveRef.update();
  }
  delAvisoCita(fecha: Date, aviso: string): void{
    this.cita.citaMensajeAvisos = this.cita.citaMensajeAvisos.filter(item => item.fechaRegistra !== fecha &&  item.aviso !== aviso);
    this.mostrarAvisos.emit(this.cita.citaMensajeAvisos);
    this.scrollNota.directiveRef.update();
  }
  delDetalleCita(fecha: Date, detalle: string): void{
    this.cita.citaMensajeDetalles = this.cita.citaMensajeDetalles.filter(item => item.fechaRegistra !== fecha && item.detalle !== detalle);
    this.mostrarDetalles.emit(this.cita.citaMensajeDetalles);
    this.scrollDetalle.directiveRef.update();
  }
  formulario(){
    this.frmNotas = this.formBuilder.group({ nota: ['', Validators.maxLength(100)] });
    this.frmAvisos = this.formBuilder.group({ aviso: ['', Validators.maxLength(100)] });
    this.frmDetalles = this.formBuilder.group({ detalle: ['', Validators.maxLength(100)] });
  }
  get mensajePendiente(): boolean {
    //Verifica que si el usuario escribio algun texto en los casilleros de nota, aviso y detalle y no presiono enter
    if(this.frmAvisos.controls.aviso.value != '') {
      this.utilsService.mostrarToast('Tienes un aviso pendiente de confirmar', 'warning');
      return false;
    }
    if(this.frmNotas.controls.nota.value != '') {
      this.utilsService.mostrarToast('Tienes una nota pendiente de confirmar', 'warning');
      return false;
    }
    if(this.frmDetalles.controls.detalle.value != '') {
      this.utilsService.mostrarToast('Tienes un detalle pendiente de confirmar', 'warning');
      return false;
    }
    return true;
  }
  get acccionCita(): typeof AccionCita {
    return AccionCita;
  }
  get citaModel(): any {
    if(!this.mensajePendiente){
      return null;
    }
    let cita: any;
    if(this.cita != null){

      const zonasCorporales = this.cita.zonasCorporales;

      //console.log(zonasCorporales);

      // this.zCorporalesCadena = zonasCorporales.map(z => z.descripcion).join('-');
      let tempHoraInicioPorZona = new Date(this.cita.horaInicio);
      const detalles = [];

      let total = 0;
      zonasCorporales.forEach(zonax => {
        const element: ElementRef<any> = new ElementRef<any>(document.getElementById('duracionIdZona'+ zonax.idZona));
        const duracion =  parseInt(element.nativeElement.value, 10);
        tempHoraInicioPorZona = this.utilsService.sumarMinutosAsDate(tempHoraInicioPorZona, duracion);

        //validar si el usuario agendado es undefined, cuando las sesiones > 1 no son comisionables
        let idUsuarioAgendado = $('[usuarioAgendado-idZona=' + zonax.idZona + ']').attr('usuarioAgendado-idUsuario');
        idUsuarioAgendado = (idUsuarioAgendado == undefined) ? null : parseInt(idUsuarioAgendado, 10);

        const precio = this.cita.zonasCorporales.find(x => x.idZona == zonax.idZona).precio;
        total = total + precio;

        detalles.push({
          idCita: this.cita.idCita,
          idZona: zonax.idZona,
          sesion: parseInt($('[sesion-idZona=' + zonax.idZona +']').val(), 10),
          idPromocionPrecio: parseInt( $('[promocion-idZona=' + zonax.idZona + ']').val() , 10),
          precioDescuento: zonax.precioDescuento,
          pagoWeb: zonax.pagoWeb,
          retroTratam: zonax.retroTratam,
          precio,
          duracion,
          idUsuarioAgendado
        });
      });

      const fechaCita = this.utilsService.formatDate(this.cita.fecha);
      const horaInicio = this.utilsService.formato_hora_hms(this.cita.horaInicio);
      const horaTermino = this.utilsService.formato_hora_hms(this.cita.horaTermino);

      let idUsuarioAtendidoPor = null;
      if($('[atendidoPor-idUsuario]').length > 0) {
        idUsuarioAtendidoPor = parseInt($('[atendidoPor-idUsuario]').attr('atendidoPor-idUsuario'), 10);
      }

      //verifica si es registrada o reprogramada
      //luego evalua si es confirmada
      let idEstado = this.cita.idCita > 0 ? 10 : 5;
      idEstado = this.esConfirmada ? 6 : idEstado;
      console.log(this.cita.idServicio,'servicio');
      cita = {
        idCita: this.cita.idCita,
        idTipoCita: Number(this.cita.idTipoCita),
        idCliente: this.cita.cliente.id,
        idTipoCliente: parseInt(this.cita.idTipoCliente.toString(), 10),
        idMedioContacto: 0, //parseInt(this.cita.idMedioContacto.toString(), 10),
        idMaquina: this.cita.idMaquina,
        idSede: parseInt(this.cita.idSede.toString(), 10),
        idUsuario: this.usuarioservice.UsuarioActual.idUsuario,
        fechaCita,
        horaInicio,
        horaTermino,
        total,
        usuarioRegistra: this.usuarioActual.nombre,
        usuarioEdita: this.usuarioActual.nombre,
        detalles,
        citaMensajeNotas: this.cita.citaMensajeNotas, //.filter(d => d. id == 0 ),
        citaMensajeAvisos: this.cita.citaMensajeAvisos, //.filter(d => d.id == 0 ),
        citaMensajeDetalles: this.cita.citaMensajeDetalles, //.filter(d => d.id == 0 ),
        idUsuarioAtendidoPor,
        idEstado,
        idServicio: parseInt(this.cita.idServicio.toString(),10),
        idDescuento: this.cita.idDescuento,
        descuentoAplicaA: this.cita.descuentoAplicaA,
        cuponDescuento: this.cuponDescuento.value,
        maquina: this.cita.maquina
      };
    }
    return cita;
  }
  citaPendiente(): void {
    this.citaService.actualizarCondicionPendiente(this.citaModel).subscribe(
      resultado => {
        if(resultado.exito) {
          this.utilsService.mostrarToast(resultado.mensaje, 'success');
        } else {
          this.utilsService.mostrarToast(resultado.mensaje, 'error');
        }
      },
      error => {
        console.log('Error al actualizar como pendiente la cita', error);
      }
    );
  }
  citaGrabar(): void {

    // Lanzar validaciones

    if(!this.validaciones() || !this.citaModel){ return; }

    this.spinner.show();
    $('.botonera-escritorio').prop( "disabled", true );

    if (this.citaModel.idCita > 0 ){
      // EDITAR

      // console.log(this.citaModel);
      // return;

      this.citaService.actualizar(this.citaModel).subscribe(
        resultado => {
          if(resultado.exito) {
            const data = resultado.response;
            // this.citaPostGrabarAcciones(resultado, 'Cita Actualizada');
            Swal.fire({
              title: 'Cita Actualizada',
              icon: 'success'
            });
            this.router.navigate([`Cita/${data.idCita}/1/${data.idCliente}`]);
          } else {
            this.utilsService.mostrarToast(resultado.mensaje, 'error');
            $('.botonera-escritorio').prop( "disabled", true );
          }
          this.spinner.hide();
        },
        error => {
          console.log('Error al actualizar la Cita: ' + error);
          this.spinner.hide();
        }
      );
    } else {
      // NUEVO
      this.citaService.grabar(this.citaModel).subscribe(
        resultado => {
          if(resultado.exito) {

            const data = resultado.response;
            Swal.fire({
              title: 'Cita Registrada',
              icon: 'success'
            });
            this.router.navigate([`Cita/${data.idCita}/1/${data.idCliente}`]);

            // this.citaPostGrabarAcciones(resultado, 'Cita Registrada');
          } else {
            this.utilsService.mostrarToast(resultado.mensaje, 'error');
            $('.botonera-escritorio').prop( "disabled", true );
          }
          this.spinner.hide();
        },
        error => {
          console.log('Error al registrar la cita', error);
          this.spinner.hide();
        }
      );
    }
  }
  citaEditar(): void{
    this.router.navigate([`/Cita/${this.cita.idCita}/${this.acccionCita.EDITAR}/${this.cita.cliente.id}`]);
      /*this.router.navigateByUrl('/Cita', { skipLocationChange: true }).then(() => {
        this.router.navigate([`/Cita/${this.cita.idCita}/${this.acccionCita.EDITAR}/${this.cita.cliente.id}`]);
      });*/
      //window.open(`/Cita/${this.cita.idCita}/${this.acccionCita.EDITAR}/${this.cita.cliente.id}`, '_self');
  }
  citaPostGrabarAcciones(resultado: any, accionCita: string){
    //mostrar mensaje ok
    Swal.fire(accionCita);
    //eliminar los datos de la cita del servicio
    this.importExportDataService.CitaExport(null);
  }
  validaciones(): boolean {
    let validacion = true;

    if(this.cita == undefined) {
      this.utilsService.mostrarToast('No ha completado los datos de la cita.', 'error');
      return false;
    } else {
      if(this.cita.zonasCorporales == undefined)
      {
        this.utilsService.mostrarToast('No ha seleccionado las zonas corporales para la cita.', 'error');
        return false;
      } else if (this.cita.zonasCorporales.length == 0){
        this.utilsService.mostrarToast('No ha seleccionado las zonas corporales para la cita.', 'error');
        return false;
      } else {
        // console.log( this.cita.zonasCorporales );

        //verificar si se ha seleccionado las promociones
        this.cita.zonasCorporales.some(zonax => {
          if($('[promocion-idZona=' + zonax.idZona + ']').val() == '0') {
            this.utilsService.mostrarToast('Seleccione la promoción.', 'error');
            validacion = false;
            return true;
          }
        });
        if(!validacion) {
          return false;
        }
      }
    }
    /*if(this.cita.idMedioContacto == 0) {
      this.utilsService.mostrarToast('Seleccione un medio de contacto.', 'error');
      return false;
    }*/
    if(this.cita.idTipoCliente == 0) {
      this.utilsService.mostrarToast('Seleccione el tipo de cliente.', 'error');
      return false;
    }
    if(this.cita.idTipoCita == 0) {
      this.utilsService.mostrarToast('Seleccione el tipo de cita.', 'error');
      return false;
    }

    if(this.cita.idMaquina == 0) {
      this.utilsService.mostrarToast('Seleccione una maquina.', 'error');
      return false;
    }

    if(this.cita.idServicio == 0) {
      this.utilsService.mostrarToast('Seleccione un servicio.', 'error');
      return false;
    }

    return validacion;
  }
  actualizarDescuentos(): void{
    const zonas = this.cita.zonasCorporales;
    const descuentoAplica = this.cita.descuentoAplicaA ? this.cita.descuentoAplicaA.split(",").map(x => parseInt(x,10)) : [];
    if(zonas){

      zonas.forEach( x => {
        if(descuentoAplica.includes(x.idZona)){
          const descuento = x.precio * ( this.descuentoAdicional / 100 );
          x.precioDescuento = x.precio - descuento;
        }else{
          x.precioDescuento = 0;
        }
      });

    }
  }

  actualizaPrecio(valor, idZona: number): void {
    this.actualizarDescuentos();
    this.calcularTotales();
  }
  ponerPrecio(idPromocionPrecio: string, idZonaCorporal: number): void {
    const precio = parseInt(idPromocionPrecio, 10);
    let precioZonaSegunPromocion = 0;
    if(precio > 0) {
      precioZonaSegunPromocion = this.cita.zonasCorporales.find(z => z.idZona == idZonaCorporal).promociones.find(p => p.idPromocionPrecio == precio).precioPromocion;
    }

    this.cita.zonasCorporales.find(z => z.idZona == idZonaCorporal).precio = precioZonaSegunPromocion;
    $('[precio-idZona=' + idZonaCorporal+']').val('S/ ' + (Math.round(precioZonaSegunPromocion * 100) / 100).toFixed(2));
    this.actualizarDescuentos();
    this.calcularTotales();
  }
  getPrecio(precio){
    return 'S/ ' + (Math.round(precio * 100) / 100).toFixed(2);
  }
  getPrecioDescuento(precio): string{
    const porcentaje = this.descuentoAdicional / 100;
    const precioDescuento = precio - (precio * porcentaje);
    return 'S/ ' + precioDescuento.toFixed(2);
  }
  historial(modal: any) : void {
    this.modalCitaHistorialRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalCitaHistorialRef.result.then();
  }
  irHorario(modal: any): void {

    this.modalCitaHorarioRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalCitaHorarioRef.result.then(()=>{
      if(this.cita.zonasCorporales != null || this.cita.zonasCorporales?.length){
        this.idDescuento.enable();
        this.cuponDescuento.enable();
      }else{
        this.idDescuento.disable();
        this.cuponDescuento.enable();
      }
    });

    if(this.cita.zonasCorporales != null){
      for(var i = 0; i < this.cita.zonasCorporales.length; i++){
      // guardo idUsuarioAgendado
        const idZonaTemp = this.cita.zonasCorporales[i].idZona.toString();
        const idUsuarioAgendadoTemp = parseInt($('[name=nombreusuario][usuarioAgendado-idZona=' + idZonaTemp + ']').attr('usuarioAgendado-idUsuario'), 10);
        const usuarioAgendadoTemp = $('[name=nombreusuario][usuarioAgendado-idZona=' + idZonaTemp + ']').val();
        this.cita.zonasCorporales[i].idUsuarioAgendado = idUsuarioAgendadoTemp;
        this.cita.zonasCorporales[i].usuarioAgendado = usuarioAgendadoTemp;

      //guardo promocion seleccionada
        const idPromoPrecioSeleccionadaTemp = parseInt($('[name=promocion][promocion-idZona=' + idZonaTemp + ']').val(), 10);
        this.cita.zonasCorporales[i].idPromocionPrecio = idPromoPrecioSeleccionadaTemp;
      }
    }

    // console.log( this.cita );
  }
  citaAtendida(): void {
    if($('#atendidoPor').val() == '') {
      this.utilsService.mostrarToast('Seleccione la especialista que atendió la cita', 'warning');
      return;
    }

    this.citaService.actualizarEstadoAtendido(this.citaModel).subscribe(
      resultado => {
        if(resultado > 0){
          $('#btnProximaCita1').show();
          $('#btnProximaCita2').show();
          Swal.fire({
              title: 'Cita Atendida, ¿Desea programar la siguiente cita?',
              icon: 'info',
              allowOutsideClick: false,
              allowEscapeKey: false,
              confirmButtonText: 'Si',
              cancelButtonText: 'No',
              showCancelButton: true
          }).then(
            result => {
              if(result.isConfirmed) {
                //this.utilsService.mostrarToast('Cargando datos para la proxima cita', 'info');

                this.cita.maestroSedes = this.maestroSedes;
                this.cita.maestroZonasCorporales = this.maestroZonasCorporales;
                this.cita.maestroMaquinaSedes = this.maestroMaquinaSedes;

                this.cita.horaInicio = null;
                this.cita.horaTermino = null;
                this.cita.idMaquina = 0;
                this.cita.horarioPorReprogramacion = true;
                this.cita.accionCita = AccionCita.SIGUIENTE;
                this.importExportDataService.CitaExport(this.cita);

                Swal.fire({
                  title: 'Seleccione fecha y horario',
                  icon: 'info',
                  allowOutsideClick: false,
                  allowEscapeKey: false,
                  confirmButtonText: 'Si'}).then( result => {
                    const queryStr = Object.keys(this.cita).map((el)=>( `${el}=${this.cita[el]}` )).join("&");
                    if(result.isConfirmed) { this.router.navigate(['Horarios']); }
                  });
              } else {
                this.router.navigate([`Cita/${this.cita.idCita}/${this.acccionCita.VER}/${this.cita.cliente.id}`]);
              }
            }
          );
        }
      },
      error => {});
  }
  citaEstado(modal: any, citaEstado: CitaEstado): void {
    this.citaActualizaCondicionEstado = citaEstado;
    this.datosCitaCondicion = this.citaModel;
    this.datosCitaCondicion.idEstado = citaEstado;

    this.modalCitaEstadoRef = this.utilsService.abrirModal(modal, 'xs')
    this.modalCitaEstadoRef.result.then(result =>  {
      if(result){
        this.eventoCondicionCambiada(true)
      }
    });
  }

  cambiarFechaAsignacion(): void{
    const modalRef = this.modalService.open(MdlFechaCitaAsignadaComponent);
    modalRef.componentInstance.cita = this.cita;
  }

  abrirSelecionarUsuario(modal: any, zonaSeleccionada?, agendado: boolean = false): void {

    // console.log('zonasCorporales', this.zonasCorporales);
    // console.log('zonasCorporalesActualizadas', this.cita.zonasCorporales);
    /*if( this.cita.accionCita !== 4 && agendado ){
      return;
    }*/
    if(zonaSeleccionada !== undefined && agendado) {
      if(!this.esNuevaZona(zonaSeleccionada)){
        return;
      }
    }

    if(zonaSeleccionada == undefined) {
      this.idZonaSeleccion = 0;
      //Usuario que atendio
      if(this.cita.accionCita == AccionCita.ATENDER){
        this.idPerfilBuscarUsuario = TipoPerfil.ESPECIALISTA.toString();
        this.modalUsuarioSeleccionRef = this.utilsService.abrirModal(modal, 'md');
      }
    } else {
      this.idZonaSeleccion = zonaSeleccionada.idZona;
      if(zonaSeleccionada.sesion > 1) {
        return;
      }
      //Usuario que agenda la zona
      if(this.cita.accionCita == AccionCita.EDITAR || this.cita.accionCita == AccionCita.NUEVA) {
        this.idPerfilBuscarUsuario = TipoPerfil.TODOS.toString();
        this.modalUsuarioSeleccionRef = this.utilsService.abrirModal(modal, 'md');
      }
    }
  }
  eventUsuarioSeleccionado(event): void {
    if(this.idZonaSeleccion == 0) {
      //Usuario que Atiende
      //si la idZona es 0 entonces es cuando se atiende y los datos pasan al campo Atendido por:
      $('[name=atendidoPor]').val(event.nombre);
      $('[name=atendidoPor]').attr('atendidoPor-idUsuario', event.idUsuario);
    } else {
      //Usuario que Agenda
      this.cita.zonasCorporales.find(z => z.idZona == this.idZonaSeleccion).usuarioAgendado = event.nombre;
      this.cita.zonasCorporales.find(z => z.idZona == this.idZonaSeleccion).idUsuarioAgendadoStr = event.idUsuario.toString();
      this.cita.zonasCorporales.find(z => z.idZona == this.idZonaSeleccion).idUsuarioAgendadoStr = event.idUsuario.toString();
      $('[name=nombreusuario][usuarioAgendado-idZona=' + this.idZonaSeleccion + ']').attr('usuarioAgendado-idUsuario', event.idUsuario);
      $('[name=nombreusuario][usuarioAgendado-idZona=' + this.idZonaSeleccion + ']').val(event.nombre);
    }
    this.idZonaSeleccion = 0;
  }
  eliminarZona(idZona): void {
    const zonasCorporales = this.cita.zonasCorporales;
    this.cita.zonasCorporales = zonasCorporales.filter(x => x.idZona != idZona);
    this.cita.duracion = this.cita.zonasCorporales.reduce(this.sumaDuracion, 0);
    this.cita.horaTermino =  this.utilsService.sumarMinutosAsDate( this.cita.horaInicio,  this.cita.duracion);
    this.cita.modificado = true;

    const descuentosAplica = this.cita.descuentoAplicaA ?  this.cita.descuentoAplicaA.split(",").map(x => parseInt(x)) : [];
    this.cita.descuentoAplicaA = descuentosAplica.filter(x => x != idZona ).join(",");
    // console.log(this.cita.descuentoAplicaA);

    this.calcularTotales();
  }
  sumaDuracion(total, num) {
    return total + num.duracion;
  }
  eliminarTodosLosMensajes(tipoMensaje): void {

    Swal.fire({
      title: 'ATENCIÓN, va a eliminar todo el contenido de ' + tipoMensaje + 's',
      html: '¿Desea continuar?',
      icon: 'warning',
      allowOutsideClick: false,
      allowEscapeKey: false,
      confirmButtonText: 'Si',
      cancelButtonText: 'No',
      showCancelButton: true
    }).then(
      result => {
        if(result.isConfirmed) {
          switch(tipoMensaje)
          {
            case 'aviso': {
              this.cita.citaMensajeAvisos = [];
              break;
            }
            case 'nota': {
              this.cita.citaMensajeNotas = [];
              break;
            }
            case 'detalle': {
              this.cita.citaMensajeDetalles = [];
              break;
            }
          }
        } else {
          return;
        }
      }
    );
  }

  activarRetroTto(event, idZona: number): void{
    this.cita.zonasCorporales.find( x => x.idZona === idZona).retroTratam = event.target.checked;
  }
  activarPagoWeb(event, idZona: number): void{
    this.cita.zonasCorporales.find( x => x.idZona === idZona).pagoWeb = event.target.checked;
  }

  eventoCondicionCambiada(event) {
    //this.router.navigate([`/Cita/${this.cita.idCita}/${this.acccionCita.VER}/${this.cita.cliente.id}`]);
    this.router.navigateByUrl('/Cita', { skipLocationChange: true }).then(() => {
      this.router.navigate([`/Cita/${this.cita.idCita}/${this.acccionCita.VER}/${this.cita.cliente.id}`]);
    });
    //window.open(`/Cita/${this.cita.idCita}/${this.acccionCita.VER}/${this.cita.cliente.id}`, '_self');
  }

  esNuevaZona( nuevaZona: any ): boolean {
    const zonaEncontrada = this.zonasCorporales.find(( x => x.idZona == nuevaZona.idZona))
    if (zonaEncontrada){
      // console.log('zonaencontrada', zonaEncontrada);
      return false;
    }else{
      // console.log('zonanoencontrada');
      return true;
    }
  }

  // Evolucion del tratamiento
  visualizarOpciones(): void{
    this.modalService.open(this.modalOpcionesEvolucion,{
      size: 'md',
      centered: true
    });
  }
  obtenerPieyCabeceradePagina(): void{
    this.sbcParametroSistemaCabeceraPagina = this.parametroSistemaService.obtenerById(11).subscribe((res) => {
      this.cabeceraPagina = res.response?.valor;
    });
    this.sbcParametroSistemaPiePagina = this.parametroSistemaService.obtenerById(12).subscribe((res) => {
      this.piePagina = res.response?.valor;
    });
  }
  evolucionTratamientoGrabar(modal: any, editar: boolean = false): void{
    this.editarEvolucion = editar;
    this.modalHistoriaClinicaRef = this.utilsService.abrirModal(modal, 'xl');
    this.modalHistoriaClinicaRef.result.then((res) => {
      if(res){
        this.obtenerEvolucionTratamiento();
      }
    });
  }
  obtenerEvolucionTratamiento(): void{
    const parametro = this.activatedRoute.snapshot.params;
    const idCita = parseInt(parametro.id, 10);

    this.ldEvolucionTratamiento = true;
    this.sbcHistoriaClinica =  this.evolucionTratamientoService.obtenerEvolucionTratamientoByCita(idCita).subscribe((res) => {

      // console.log('evoluciontratamiento',res);

      if(!res){
        const evot: EvolucionTratamiento = new EvolucionTratamiento();
        evot.idCita = idCita;
        evot.usuarioRegistro = this.usuarioService.UsuarioActual.nombre;
        evot.idUsuarioRegistro = this.usuarioService.UsuarioActual.idUsuario;
        evot.idUsuarioModifico = null;
        this.evolucionTratamiento = evot;
        return;
      }

      this.evolucionTratamiento = res;
      this.evolucionTratamiento.idUsuarioModifico = this.usuarioService.UsuarioActual.idUsuario;
      this.carSubTitleEvolucion = '(EVT-' + this.evolucionTratamiento.id.toString().padStart(8,'0') + ') FECHA DE REGISTRO: ' + this.utilsService.formato_FechaFullString(this.evolucionTratamiento.fechaRegistro,'-',':') + ' - REGISTRADO POR: ' + this.evolucionTratamiento.usuarioRegistro;
    }, error => {
      console.log(error);
    }, () => {
      this.ldEvolucionTratamiento = false;
    });
  }
  exportarHistoriaClinicaPdf(view: boolean = false): void{

    if(!this.evolucionTratamiento){
      this.utilsService.mostrarToast('Registrar historia clinica','warning');
      return;
    }
    this.evolucionTratamientoService.exportarEvolucionTratamientoPdf(this.evolucionTratamiento,this.cita.cliente,this.cabeceraPagina,this.piePagina,view);

  }
  verFotos(zonaEvolucionDetalle: EvolucionTratamientoZona){
    this.fotos = [];
    this.zonaEvolucionTratamiento = zonaEvolucionDetalle;
    this.spinner.show();
    this.ldObtenerFotosById = true;
    this.sbcObtenerFotosById = this.evolucionTratamientoService.obtenerFotosById(zonaEvolucionDetalle.id).subscribe((res) => {
      if(!res.foto1){
        this.ldObtenerFotosById = false;
        this.spinner.hide();
        this.utilsService.mostrarToast('La zona no tiene fotos registradas','warning');
        return;
      }

      if( res.foto1 ){ this.fotos.push(res.foto1); }
      if( res.foto2 ){ this.fotos.push(res.foto2); }
      this.ldObtenerFotosById = false;
      this.spinner.hide();
      this.modalService.open(this.modalFotosEvolucion,{
        size: 'lg',
        centered: true
      });

    }, error => {
      console.log(error);
      this.ldObtenerFotosById = false;
    })

  }



  // Cita Detalle
  obtenerDetalleCita(): void{
    const parametro = this.activatedRoute.snapshot.params;
    const idCita = parseInt(parametro.id, 10);

    this.ldCollectionDetalleCita = true;
    this.sbcCollectionCitaDetalle = this.citaDetalleService.obtenerDetalleByCita( idCita ).subscribe( (res) => {
      this.collectionCitaDetalle = res;
      this.ldCollectionDetalleCita = false;
    }, error => {
      console.error(error);
      this.ldCollectionDetalleCita = false;
    });
  }
  showZone( idCitaDetalle: number ): string{
    const citaDetalle = this.collectionCitaDetalle.find( cd => cd.id === idCitaDetalle );
    if(citaDetalle){
      return citaDetalle.zona.nombre;
    }
    return '';
  }
  // Cita Medicion
  citaMedicionGrabar(modal: any, tipoMedicion: number): void{
    this.tipoMedicion = tipoMedicion;
    if(!this.tipoMedicion){
      this.utilsService.mostrarToast('Seleccionar un tipo de medición','warning');
      return;
    }

    switch (tipoMedicion){
      case 1: this.citaMedicion = this.citaSatisfaccion;break;
      case 2: this.citaMedicion = this.citaEfectividad;break;
      default: break;
    }

    this.modalCitaMedicionRef = this.utilsService.abrirModal(modal, 'md');
    this.modalCitaMedicionRef.result.then((res) => {
      this.citaMedicionSatisfaccion();
      this.citaMedicionEfectividad();
    });
  }
  citaMedicionSatisfaccion(): void{
    const parametro = this.activatedRoute.snapshot.params;
    const idCita = parseInt(parametro.id, 10);
    this.citaMedicionService.obtenerMedicionByIdCita(idCita, 1).subscribe((res) => {
      this.citaSatisfaccion = res;
    });
  }
  citaMedicionEfectividad(): void{
    const parametro = this.activatedRoute.snapshot.params;
    const idCita = parseInt(parametro.id, 10);
    this.citaMedicionService.obtenerMedicionByIdCita(idCita, 2).subscribe((res) => {
      this.citaEfectividad = res;
    });
  }


  // Opciones menu movil
  verOpciones(): void{
    if(!this.utilsService.isLargeScreen()){
      this.bottomSheet.open(this.TemplateBottomSheet);
    }
  }
  cerrarOpciones(): void{
    this.bottomSheet.dismiss();
  }


  // Init data
  listarMedioContacto(): void{
    this.sbcMedioContacto = this.medioContactoService.obtenerMedioContacto().subscribe((res) => {
      //console.log(res);
      this.maestroMedioContacto = res;
      console.info('[Listar] Medio de contacto');
    },error => {
      console.log(error);
    })
  }

  listarCupones(): void{
    this.sbcCollectionCupon = this.descuentoService.obtenerListado().subscribe((res) => {
      //console.log(res);
      this.collectionCupones = res;
      console.info('[Listar] Cupones');
    },error => {
      console.log(error);
    })
  }

  listarServicios(): void{
    this.sbcServicios = this.servicioService.listarByEstado(1).subscribe((res)  => {
      this.servicios = res;
    }, error => {
      console.log(error);
    })
  }


  // ChangeEvents
  actualizarDescuento(event): void{
    const id = parseInt(event.target.value);
    this.cita.idDescuento;
    if(id){
      this.descuentoAdicional = this.collectionCupones.find( x => x.id).porcentaje;
    }else{
      this.descuentoAdicional = 0;
      this.cita.descuentoAplicaA = null;
      this.cita.zonasCorporales.forEach(x => {
        x.precioDescuento = 0;
      });
    }
  }



  // Funciones
  obtenerDescripcionPromocion(idPromocionPrecio): string{
    return '';
  }
  aplicaDescuentoAdicional(idZona: number): boolean{
    if(this.cita.descuentoAplicaA){
      const ids = this.cita.descuentoAplicaA.split(",").map( x => parseInt(x,10));
      return ids.includes(idZona);
    }

    return false;
  }
  activarCampos(): boolean{
    if(this.accionCita === 4 || this.accionCita === 2){
      return true;
    }
    return false;
  }
  verBotonCambiarFechaLlamada(): boolean{
    return this.usuarioService.UsuarioActual.idUsuario === this.cita.idUsuarioAsignado;
  }

}
