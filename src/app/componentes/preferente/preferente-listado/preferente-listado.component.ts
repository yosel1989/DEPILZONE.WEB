import { DatePipe } from '@angular/common';
import {AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import Swal from 'sweetalert2';
import {MaestroPreferente, Preferente} from '../preferente.models';
import { DataTableDirective } from 'angular-datatables';
import { SignalRService } from 'src/app/shared/services/signal-r.service';
import { EstadoService } from '../../../shared/services/estado.service';
import { UtilsService } from 'src/app/shared/services/funciones/utils.service';
import { PreferenteService } from 'src/app/shared/services/preferente.service';
import { MedioContactoService } from '../../../shared/services/medio-contacto.service';
import { UsuarioService } from 'src/app/shared/services/usuario.service';
import { UbicacionService } from 'src/app/shared/services/ubicacion.service';
import { ZonaCorporalService } from '../../../shared/services/zona-corporal.service';
import { Usuario } from 'src/app/shared/models/usuario';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MensajeSignalR } from '../../../shared/services/signal-r.service';
import { GlobalConstants } from 'src/commons/global-constants';
import { PreferenteAtencionComponent } from '../preferente-atencion/preferente-atencion.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { TipoMensajeSignalR, TipoPerfil } from '../../../shared/enumeracion/enums';
import { Subscription } from 'rxjs';
import {MatBottomSheet} from "@angular/material/bottom-sheet";
declare var $;

import * as XLSX from 'xlsx';

@Component({
  selector: 'app-preferente-listado',
  templateUrl: './preferente-listado.component.html',
  styleUrls: ['./preferente-listado.component.scss'],
  providers: [DatePipe, SignalRService]
})
export class PreferenteListadoComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(PreferenteAtencionComponent, {static: false}) preferenteAtencionComponent: PreferenteAtencionComponent;

  listaMaestra = new MaestroPreferente();
  zonaCorporalDetalle: any = [];
  numeroDetalle: any = [];
  listaTeleoperadorConfirmado: any = [];

  dtpFechaDesde = '';
  dtpFechaHasta = '';
  cboUsuario = '0';
  cboMedioContacto = '0';

  frmFiltroGrilla: FormGroup;
  idPerfil: TipoPerfil;
  mostrarFiltro = true;
  usuarioActual: Usuario;
  idPreferente: number;
  datosPreferente: any[];

  mostrarBtnAtender: boolean = false;
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  // modales
  modalPreferenteDatosRef: NgbModalRef;
  modalPreferenteAsignarRef: NgbModalRef;
  modalPreferenteAtencionRef: NgbModalRef;
  modalAsignacionRef: NgbModalRef;

  // datatable
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  dataTable: any;
  optionsDtPreferentes = {};
  selected = 0;

  // subscripciones
  sbcCollection: Subscription;
  sbcActualizarEstadoVisto: Subscription;
  sbcGSignal: Subscription;
  sbcCollectionEstados: Subscription;
  sbcGSignalResponderEscaneo: Subscription;
  sbcCollectionTeleoperador: Subscription;
  sbcCollectionMedioContacto: Subscription;
  sbcCollectionZonasCorporales: Subscription;
  sbcCollectionDepartamentos: Subscription;

  tipoPerfil = TipoPerfil;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private medioContactoService: MedioContactoService,
    private preferenteService: PreferenteService,
    private usuarioService: UsuarioService,
    private zonaCorporalService: ZonaCorporalService,
    private ubicacionService: UbicacionService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private estadoService: EstadoService,
    private utilsService: UtilsService,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet
  ) {
  }

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.sbcGSignal = GlobalConstants.gSignalService.signalReceived.subscribe((trama: MensajeSignalR) => this.procesarMensajeSignalR(trama));

    this.idPerfil = this.usuarioActual.idperfil;
    if (this.idPerfil === TipoPerfil.OPERADOR || this.idPerfil == TipoPerfil.ESPECIALISTA) {
      this.mostrarFiltro = false;
      this.mostrarBtnAtender = true;
    }

    const fechaHoy = new Date();
    this.dtpFechaDesde = this.datePipe.transform(fechaHoy, 'yyyy-MM-dd');
    this.dtpFechaHasta = this.datePipe.transform(fechaHoy, 'yyyy-MM-dd');

    this.inicializarFormulario();
    this.teleoperadorListar();
    this.medioContactoListar();
    this.zonasCorporalesListar();
    this.departamentoListar();
    this.estadoListar();
    this.buildtable(this.idPerfil);
  }

  ngOnDestroy(): void {
    // Destroy modal
    if( this.modalPreferenteAsignarRef ){ this.modalPreferenteAsignarRef.close(); }
    if( this.modalPreferenteAtencionRef ){ this.modalPreferenteAtencionRef.close(); }
    if( this.modalPreferenteDatosRef ){ this.modalPreferenteDatosRef.close(); }
    // Destroy subscription
    if( this.sbcCollection ){ this.sbcCollection.unsubscribe(); }
    if( this.sbcActualizarEstadoVisto ){ this.sbcActualizarEstadoVisto.unsubscribe(); }
    if( this.sbcGSignal ){ this.sbcGSignal.unsubscribe(); }
    if( this.sbcGSignalResponderEscaneo ){ this.sbcGSignalResponderEscaneo.unsubscribe(); }
    if( this.sbcCollectionEstados ){ this.sbcCollectionEstados.unsubscribe(); }
    if( this.sbcCollectionTeleoperador ){ this.sbcCollectionTeleoperador.unsubscribe(); }
    if( this.sbcCollectionMedioContacto ){ this.sbcCollectionMedioContacto.unsubscribe(); }
    if( this.sbcCollectionZonasCorporales ){ this.sbcCollectionZonasCorporales.unsubscribe(); }
    if( this.sbcCollectionDepartamentos ){ this.sbcCollectionDepartamentos.unsubscribe(); }
    // Destroy bottom sheet
    if( this.bottomSheet ){ this.bottomSheet.ngOnDestroy(); }
    // Destroy datatable
    if(this.dataTable){ this.dataTable.destroy(true);}
  }

  ngAfterViewInit(): void{

    const _this = this;
    const usuarioTemp = this.usuarioActual;
    this.datatableElement.dtInstance.then((dtInstance: any) => {

      _this.dataTable = dtInstance;

      dtInstance.on('select', function (e, dt, type, indexes )  {
        if ( type === 'row' ) {
          const data = dtInstance.rows('.selected').data()[0];
          _this.idPreferente = data.id;

          if(usuarioTemp.idperfil == TipoPerfil.MARKETING || usuarioTemp.idperfil == TipoPerfil.SUPERVISOR) {
            if(data.idEstado == 1) {
              //$('#btnEditar1, #btnEditar2, #btnAsignar1, #btnAsignar2').show();
            }
          }
          if(usuarioTemp.idperfil == TipoPerfil.OPERADOR || usuarioTemp.idperfil == TipoPerfil.ESPECIALISTA) {
            $('#btnAtender1, #btnAtender2').show();
          }
          _this.verOpciones();
        }
        _this.selected = dtInstance.rows({ selected: true }).count();
      });

      dtInstance.on('deselect', function (e, dt, type, indexes ) {
        _this.idPreferente = 0;
        if(usuarioTemp.idperfil == TipoPerfil.MARKETING || usuarioTemp.idperfil == TipoPerfil.SUPERVISOR) {
          $(' #btnEditar2').hide();
        }
        if(usuarioTemp.idperfil == TipoPerfil.OPERADOR || usuarioTemp.idperfil == TipoPerfil.ESPECIALISTA) {
          $('#btnAtender1, #btnAtender2').hide();
        }
        _this.selected = dtInstance.rows({ selected: true }).count();
      });
   });
  }
  inicializarFormulario(): void {
    this.frmFiltroGrilla = this.formBuilder.group({
      filterDesde: [''],
      filterHasta: [''],
      filterEstado: [''],
      filterTeleoperador: [''],
      filterMedioContacto: ['']
    });
    this.frmFiltroGrilla.patchValue({
      filterDesde: this.dtpFechaDesde,
      filterHasta: this.dtpFechaHasta,
      filterEstado: 1
    });
  }
  get filtros(): any {
    const filtrosPreferente = {
      desde: this.frmFiltroGrilla.value.filterDesde,
      hasta: this.frmFiltroGrilla.value.filterHasta,
      estado: this.frmFiltroGrilla.value.filterEstado === '' ? 0 : this.frmFiltroGrilla.value.filterEstado,
      teleoperador: this.frmFiltroGrilla.value.filterTeleoperador === '' ? 0 : this.frmFiltroGrilla.value.filterTeleoperador,
      medioContacto: this.frmFiltroGrilla.value.filterMedioContacto === '' ? 0 : this.frmFiltroGrilla.value.filterMedioContacto,
      usuarioId: this.usuarioActual.idUsuario
    };
    return filtrosPreferente;
  }
  buildtable(idPerfil: TipoPerfil): void {
    this.optionsDtPreferentes = {
      ajax: (dataTablesParameters: any, callback) => {
        this.spinner.show();
        this.sbcCollection = this.preferenteService.preferenteObtenerPorFiltros(this.filtros).subscribe(
          data => {
            this.datosPreferente = data;

            if(data.length > 0){
              // Si es usuario OPERADOR cambiar estado de preferente por visto cuando se lista en la pantalla
              if(this.usuarioActual.idperfil == TipoPerfil.OPERADOR || this.usuarioActual.idperfil == TipoPerfil.ESPECIALISTA) {
                let ids = [];
                for(var i = 0; i < data.length; i++) {
                   ids.push(data[i].id);
                }

                this.sbcActualizarEstadoVisto = this.preferenteService.actualizaEstadoVisto({ ids }).subscribe(
                  resultado => console.log('preferente actualizado a visto')
                );
              }
            }

            callback({ data  });
            this.spinner.hide();
          },
          error =>  {
            console.log('Error al obtener los preferentes', error);
            this.spinner.hide();
          }
        );
        $('#btnEditar1, #btnEditar2, #btnAsignar1, #btnAsignar2, #btnAtender1, #btnAtender2').hide();
      },
      select: {
        selector: 'td:not(:first-child)'
      },
      searching: false,
      'columnDefs': [{
        'max-width': '34px',
        'targets': 0
      }],
      columns: [
        {
          "className":      'dtr-control',
          "orderable":      false,
          "data":           null,
          "defaultContent": '',
          width: '0px'
        },
        { title: 'PREFERENTE', width: '10%', data: 'nombres' },
        { title: 'ID', width: '0', data: 'id', visible: false },
        { title: 'ESTADO', width: '10%', data: 'idEstado', visible: (this.usuarioActual.idperfil != TipoPerfil.OPERADOR), render(data): any{
          switch (data){
            case 1: return '<span class="label theme-bg-red">SIN ASIGNAR</span>';
            case 2: return '<span class="label theme-bg-yellow f-12">ASIGNADO</span>';
            case 3: return '<span class="label theme-bg-green f-12">VISTO</span>';
            case 4: return '<span class="label theme-bg-black f-12" style="color: white;">TRABAJADO</span>';
            }
          }
        },
        { title: 'ATENCION', width: '5%', data: 'estadoAtencion' },
        { title: 'CELULAR', width: '5%', data: 'celular' },
        { title: 'ZONA', width: '5%', data: 'zonaCorporal' },
        { title: 'TELEOPERADORA',  width: '"5%', data: 'teleoperadora', visible: (this.usuarioActual.idperfil != TipoPerfil.OPERADOR) },
        { title: 'CORREO', width: '5%', data: 'email' },
        { title: 'CONTACTO', width: '5%', data: 'medioContacto' },
        { title: 'DISTRITO', width: '5%', data: 'distrito' },
        { title: 'OBSERVACION', width: '5%', data: 'observacion' },
        { title: 'FEC. INGR.', width: '5%', data: 'fechaRegistra' },
        { title: 'FEC. ASIG.', width: '5%', data: 'fechaAsignacion' },
        ],
      serverSide: false,
      processing: false,
      async: true,
      buttons: [ 'excel' ],
      language: this.utilsService.datatableIdioma,
      autoWidth: false,
      responsive: {
        details: {
          renderer: function ( api, rowIdx, columns: any[] ) {
            const data = columns.map( x => {
              return x.hidden ?
                '<tr data-dt-row="'+x.rowIndex+'" data-dt-column="'+x.columnIndex+'">'+
                '<td><b>'+x.title+'</b></td>'+
                '<td><b>:</b></td>'+
                '<td>'+x.data+'</td>'+
                '</tr>' :
                '';
            }).join('');
            const table = document.createElement('table');
            table.classList.add('w-100','table-child');
            table.innerHTML = data;
            return data ? table : false;
          }
        }
      },
      order: []
    };
  }
  procesarMensajeSignalR(trama: MensajeSignalR): void {
    switch (trama.tipo)
    {
      case TipoMensajeSignalR.Actividad: {
        if (this.usuarioActual.idperfil == TipoPerfil.OPERADOR){
          Swal.fire({
            title: 'Hola ' + this.usuarioActual.nombre.split(' ')[0] + ', ¿Estas en línea?',
            icon: 'info',
            focusConfirm: true,
            allowOutsideClick: false,
            confirmButtonText:
             '<i class="fa fa-thumbs-up"></i> Confirmar!'
          }).then((result) => {
            if (result.isConfirmed) {
              const usuario = new Usuario(this.usuarioActual.idUsuario, this.usuarioActual.nombre, '', '', 0, 0, '', 0, '');
              this.sbcGSignalResponderEscaneo = GlobalConstants.gSignalService.preferenteResponderEscaneo(usuario).subscribe(respuesta => {});
              Swal.fire('Confirmado!', '', 'success');
            }
          });
        }
        break;
      }
      case TipoMensajeSignalR.RespuestaActividad: {
        if (this.usuarioActual.idperfil === TipoPerfil.MARKETING || this.usuarioActual.idperfil === TipoPerfil.SUPERVISOR){
          const usuario = {
            idUsuario: trama.datos.IdUsuario,
            nombre: trama.datos.Nombre
          };
          this.utilsService.mostrarToast(trama.datos.Nombre + ' a confirmado', 'success');
          const existeUsuario = this.listaTeleoperadorConfirmado.find(f => f.idUsuario === usuario.idUsuario);
          if (existeUsuario == null){
            this.listaTeleoperadorConfirmado.push(usuario);
          }
        }
        break;
      }
      case TipoMensajeSignalR.PreferenteAsignado: {
        const idTeleoperador = trama.datos.Response.IdTeleoperador;
        if (idTeleoperador === this.usuarioActual.idUsuario || this.usuarioActual.idperfil === TipoPerfil.MARKETING || this.usuarioActual.idperfil === TipoPerfil.SUPERVISOR) {
          this.prefListar();
        }
        break;
      }
      case TipoMensajeSignalR.RetornoPreferente: {
        this.prefListar();
        break;
      }
    }
  }
  teleoperadorListar(): void{
    this.sbcCollectionTeleoperador =  this.usuarioService.obtenerByIdPerfil(TipoPerfil.OPERADOR.toString(), 0).subscribe(
    resultado => this.listaMaestra.teleoperadores = resultado);
  }
  medioContactoListar(): void{
    this.sbcCollectionMedioContacto =  this.medioContactoService.obtenerMedioContacto().subscribe(
      resultado => this.listaMaestra.mediosContactos = resultado);
  }
  zonasCorporalesListar(): void{
    this.sbcCollectionZonasCorporales = this.zonaCorporalService.obtener().subscribe(
      resultado => this.listaMaestra.zonasCorporales = resultado);
  }
  departamentoListar(): void{
    this.sbcCollectionDepartamentos = this.ubicacionService.obtenerDepartamento2().subscribe(
      resultado => this.listaMaestra.departamentos = resultado);
  }
  estadoListar(): void{
    this.sbcCollectionEstados = this.estadoService.obtenerEstadoByEntidad('Preferente').subscribe(resultado => {
      // if (this.usuarioActual.idperfil === TipoPerfil.OPERADOR){
      //    resultado = resultado.filter(item => item.id === 3 || item.id === 4 || item.id === 2);
      // }
      this.listaMaestra.estado = resultado;
    });
  }
  prefListar(): void{
    this.selected = 0;
    this.dataTable.ajax.reload();
  }

  prefNuevo(modal: any): void{
    this.idPreferente = 0;
    this.modalPreferenteDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPreferenteDatosRef.result.then( result => this.prefListar());
  }
  prefEditar(modal: any): void{
    this.modalPreferenteDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPreferenteDatosRef.result.then( result => this.prefListar());
  }
  prefAsig(modal: any): void{
    this.modalPreferenteAsignarRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPreferenteAsignarRef.result.then( result => this.prefListar());
  }
  prefAtendido(modal: any): void {
    this.modalPreferenteAtencionRef = this.utilsService.abrirModal(modal, 'md');
    this.modalPreferenteAtencionRef.result.then( result => this.prefListar());
  }
  prefImportarExcel(event): void {
    if(event.target.files){

      const file: File = event.target.files[0];
      if( file.name.split('.').pop().toLowerCase() !== 'xlsx' ){
        this.utilsService.mostrarToast('Seleccionar un archivo excel','warning');
        return;
      }

      //console.log( file);
      Swal.fire({
        html: 'Desea importar los datos del archivo <b>' + file.name + '</b>?',
        icon: 'info',
        focusConfirm: true,
        allowOutsideClick: false,
        confirmButtonText: 'Si',
        showCancelButton: true,
        cancelButtonText: 'No'
      }).then( async (result) => {
        const fileReader = new FileReader();
        let arrayBuffer: any;
        if (result.isConfirmed) {
          fileReader.readAsArrayBuffer(file);
          fileReader.onload = (e) => {
            arrayBuffer = fileReader.result;
            const data = new Uint8Array(arrayBuffer);
            const arr = [];
            for(let i = 0; i != data.length; ++i) arr[i] = String.fromCharCode(data[i]);
            const bstr = arr.join("");
            const workbook = XLSX.read(bstr, {type:"binary"});
            const first_sheet_name = workbook.SheetNames[0];

            const worksheet = workbook.Sheets[first_sheet_name];
            const arraylist: any = XLSX.utils.sheet_to_json(worksheet,{raw:true,defval:""});

            if(!arraylist.length){ return }

            const headersOrigin = ['Nombres','Apellidos','Correo','Telefono','IdMedioContacto','Observacion'];
            const headersFile = Object.keys(arraylist[0]);

            for ( const header  in headersFile) {
              if(!headersOrigin.includes(headersFile[header])){
                this.utilsService.mostrarToast('Existe un error en las cabeceras del archivo', 'warning');
                return;
              }
            }

            const preferentes: Preferente = arraylist.map( p => {
              const preferente = new Preferente();
              preferente.nombres = p.Nombres.trim();
              preferente.apellidos = p.Apellidos.trim();
              preferente.email = p.Correo.trim();
              preferente.telefono = this.convertirNumeroYPrefijo( p.Telefono.toString().replaceAll(' ','').replace('+','') );
              preferente.usuarioRegistra = this.usuarioActual.nombre;
              preferente.idMedioContacto = parseInt(p.IdMedioContacto,10);
              preferente.observacion = p.Observacion.trim();
              return preferente;
            });


            this.spinner.show();
            this.preferenteService.importarPreferentes(preferentes).subscribe((res)=>{
              if(res.status === 201){
                this.spinner.hide();
                this.prefListar();
                Swal.fire({
                  text: 'Se importo correctamente la lista de preferentes al registro!!!',
                  icon: 'success',
                  focusConfirm: true,
                  allowOutsideClick: false,
                  showCancelButton: false,
                  showConfirmButton: false,
                  timer: 1000
                });
              }else{
                this.spinner.hide();
                console.log(res.message);
                this.utilsService.mostrarToast('Ocurrio un error al intentar importar los preferentes','error');
              }
            }, error => {
              this.spinner.hide();
              console.log(error);
            })

          }
        }else{
          event.target.value = null;
        }
      });
    }
  }
  convertirNumeroYPrefijo(numero: string): string{
    let numeroFinal = "";

    if (!numero.length){ return numeroFinal }

    numeroFinal = numero.substr(-9);

    const pref = numero.substr(0,(numero.length - 9) );
    if(pref){
      if(pref.includes('51')){
        numeroFinal = '051' + numeroFinal;
      }else{
        numeroFinal = pref + numeroFinal;
      }
    }else{
      numeroFinal = '051' + numeroFinal;
    }

    return numeroFinal;
  }
  exportarTabla(): void{
    this.dataTable.button(0).trigger();
  }
  irAsignacion(modal: NgbModalRef, reasignacion): void {
    this.modalAsignacionRef = this.utilsService.abrirModal(modal, 'xl');
    this.modalAsignacionRef.result.then((res) => {
      if(res){
        Swal.fire({
          title: 'Las citas fueron asignadas correctamente!!!',
          icon: 'success',
          focusConfirm: true,
          allowOutsideClick: false,
          confirmButtonText: 'Si',
          showCancelButton: true,
          cancelButtonText: 'No'
        });
        this.prefListar();
      }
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


}
