import {AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { DataTableDirective } from 'angular-datatables';
import { CajaService } from '../../../shared/services/caja.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Usuario } from 'src/app/shared/models/usuario';
import { UsuarioService } from '../../../shared/services/usuario.service';
import Swal from 'sweetalert2';
import { NgxSpinnerService } from 'ngx-spinner';
import {Subscription} from "rxjs";
import Api = DataTables.Api;
import {MatBottomSheet} from "@angular/material/bottom-sheet";
declare var $: any;

@Component({
  templateUrl: 'caja-listado.component.html'
})

export class CajaListadoComponent implements OnInit, OnDestroy, AfterViewInit {

  frmFiltroGrilla: FormGroup;

  usuarioActual: Usuario;
  datosCajaDiario: any;
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  // Modals
  modalCajaDatosRef: NgbModalRef;
  modalCajaAperturaRef: NgbModalRef;
  modalCajaCuadreRef: NgbModalRef;


  // Datatable
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  dtResponsiveOptions: any = {};
  idCajaSeleccionado = 0;
  selected = 0;
  dataTable: any;
  cajaSeleccionado: any = null;

  // Subscriptions
  sbcCollection: Subscription;
  sbcAbrirCerrarCaja: Subscription;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private cajaService: CajaService,
    private formBuilder: FormBuilder,
    private utilsService: UtilsService,
    private usuarioService: UsuarioService,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet
  ){ }

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.inicializarFormulario();
    this.buildtable();
  }
  ngOnDestroy(): void {
    // Destroy modals
    if( this.modalCajaAperturaRef ){ this.modalCajaAperturaRef.close(); }
    if( this.modalCajaCuadreRef ){ this.modalCajaCuadreRef.close(); }
    if( this.modalCajaDatosRef ){ this.modalCajaDatosRef.close(); }
    // Destroy subscription
    if( this.sbcCollection ){ this.sbcCollection.unsubscribe(); }
    if( this.sbcAbrirCerrarCaja ){ this.sbcAbrirCerrarCaja.unsubscribe(); }
  }

  inicializarFormulario(): void {
    this.frmFiltroGrilla = this.formBuilder.group({
      filterCaja: ['']
    });
  }

  ngAfterViewInit(): void{

    const _this = this;
    this.datatableElement.dtInstance.then((dtInstance: any) => {

      _this.dataTable = dtInstance;

      dtInstance.on('select', function (e, dt, type, indexes ) {
        if ( type === 'row' ) {
          const data = dtInstance.rows('.selected').data()[0];

          _this.idCajaSeleccionado = data.id;
          _this.datosCajaDiario = {
             id: data.id,
             descripcion: data.descripcion
           }
           _this.cajaSeleccionado = data;

          _this.verOpciones();
        }
        _this.selected = dtInstance.rows({ selected: true }).count();
      });
      dtInstance.on('deselect', function (e, dt, type, indexes ) {
        _this.idCajaSeleccionado = 0;
        _this.selected = dtInstance.rows({ selected: true }).count();
      });
   });
  }

  buildtable(): void{
    this.dtResponsiveOptions = {
      ajax: (dataTablesParameters: any, callback) => {
        const strFiltro = this.frmFiltroGrilla.controls.filterCaja.value;
        const mensajeError = 'Error al obtener cajas';

        this.spinner.show();

        strFiltro === '' ?
          this.sbcCollection = this.cajaService.obtener().subscribe(
            resultado => {
              callback({ data : resultado });
              this.spinner.hide();
            },
            error => {
             console.log(mensajeError, error);
             this.spinner.hide();
            }
          )
          :
          this.sbcCollection = this.cajaService.searchByLikeNombre(strFiltro).subscribe(
            resultado => {
              callback({ data: resultado, })
              this.spinner.hide();
            },
            error => {
              console.log(mensajeError, error);
              this.spinner.hide();
            }
          );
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
        { title: 'ID', data: 'id', width: '4%', visible: false },
        { title: 'DESCRIPCION', data: 'descripcion', width: '20%' },
        { title: 'SEDE', data: 'sede', width: '20%' },
        { title: 'APERTURA', data: 'apertura', width: '20%' },
        { title: 'RESPONSABLE', data: 'usuarioResponsable', width: '20%' },
        { title: 'ÚLTIMA APERTURA', data: 'fechaApertura', width: '20%' },
        { title: 'ESTADO', width: '5%', data: 'idEstado', visible: false, render: (data) => {
            return data === 1 ? '<span class="small theme-bg text-white p-1 estado rounded">ACTIVO</span>' : '<span class="small theme-bg2 text-white p-1 estado rounded">INACTIVO</span>';
          },
        },
      ],
      serverSide: false,
      processing: false,
      async: true,
      buttons: [
        'excel'
      ],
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
      }
    };
  }

  cajaListar(): void {
    this.dataTable.ajax.reload();
  }

  cajaNuevo(modal: NgbModalRef): void {
    this.idCajaSeleccionado = 0;
    this.modalCajaDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalCajaDatosRef.result.then(result => this.cajaListar());
  }
  cajaEditar(modal: NgbModalRef): void {
    this.modalCajaDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalCajaDatosRef.result.then(result => this.cajaListar());
  }
  cajaCuadre(modal: NgbModalRef): void {
    this.modalCajaCuadreRef = this.utilsService.abrirModal(modal, 'md');
  }
  cajaAbrirCerrar(abrirCaja: boolean, modal: NgbModalRef): void {
    const mensajePregunta = abrirCaja ? '¿Desea aperturar la caja?' : '¿Desea cerrar la caja?'
    this.datosCajaDiario.abrirCaja = abrirCaja;
    this.datosCajaDiario.idUsuarioResponsable = this.usuarioActual.idUsuario;

    Swal.fire({
      title: mensajePregunta,
      icon: 'info',
      allowOutsideClick: false,
      allowEscapeKey: false,
      confirmButtonText: 'Si',
      cancelButtonText: 'No',
      showCancelButton: true
    }).then(
      result => {

        if(result.isConfirmed) {
          if(abrirCaja){
            //Apertura
            this.modalCajaAperturaRef = this.utilsService.abrirModal(modal, 'md');
            this.modalCajaAperturaRef.result.then(result => this.cajaListar());

          } else {
            //Cierre
            this.sbcAbrirCerrarCaja = this.cajaService.abrirCerrar(this.datosCajaDiario).subscribe(
              resultado => {
                if (resultado.exito) {
                  this.utilsService.mostrarToast(resultado.mensaje, 'success');
                  this.cajaListar();
                } else {
                  this.utilsService.mostrarToast(resultado.mensaje, 'error');
                }
              },
              error => console.log("Error al abrir o cerrar la caja", error)
            );
          }

        }
      }
    );
  }

  exportarTabla(): void{
    this.dataTable.button(0).trigger();
  }

  // Bottom sheet
  verOpciones(): void{
    if(!this.utilsService.isLargeScreen()){
      this.bottomSheet.open(this.TemplateBottomSheet);
    }
  }
  cerrarOpciones(): void{
    this.bottomSheet.dismiss();
  }
}



