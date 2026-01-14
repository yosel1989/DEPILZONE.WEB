import {AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { DataTableDirective } from 'angular-datatables';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { PerfilService } from '../../../shared/services/perfil.service';
import { SedeService } from '../../../shared/services/sede.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { Usuario } from 'src/app/shared/models/usuario';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import {MatBottomSheet} from "@angular/material/bottom-sheet";


@Component({
  templateUrl: 'usuario-listado.component.html'
})
export class UsuarioListadoComponent implements OnInit, OnDestroy, AfterViewInit {

  idUsuario: number;
  id: number;
  maestroPerfiles = [];
  maestroSedes= [];
  usuario = new Usuario(0, '', '', '', 0, 1, '', 0, '');
  listaUsuarioPerfil: any;
  listaDocumentacion: any;
  frmFiltroGrilla: FormGroup;
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  // Datatable
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  dtResponsiveOptions: any = {};
  selected = 0;
  dataTable: any;

  // Modals
  modalUsuarioDatosRef: NgbModalRef;

  // Subscriptions
  sbcCollection: Subscription;
  sbcCollectionPerfiles: Subscription;
  sbcCollectionSede: Subscription;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private usuarioService: UsuarioService,
    private perfilService: PerfilService,
    private sedeService: SedeService,
    private formBuilder: FormBuilder,
    private utilsService: UtilsService,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet
    ) { }

  ngOnInit() {
    this.inicializarFormulario();
    this.obtenerPerfil();
    this.obtenerSede();
    this.buildtable();
  }

  ngOnDestroy(): void {
    // Destroy  modals
    if( this.modalUsuarioDatosRef ){ this.modalUsuarioDatosRef.close(); }
    // Destroy subscriptions
    if( this.sbcCollection ){ this.sbcCollection.unsubscribe(); }
    if( this.sbcCollectionPerfiles ){ this.sbcCollectionPerfiles.unsubscribe(); }
    if( this.sbcCollectionSede ){ this.sbcCollectionSede.unsubscribe(); }
  }

  ngAfterViewInit(): void{
    const _this = this;
    this.datatableElement.dtInstance.then((dtInstance: any) => {

      _this.dataTable = dtInstance;

      dtInstance.on('select', function (e, dt, type, indexes )  {
        if ( type === 'row' ) {
          const data = dtInstance.rows('.selected').data()[0];

          _this.id = data.idUsuario;
          _this.idUsuario = data.idUsuario;
          _this.listaDocumentacion = data;

          _this.verOpciones();
        }
        _this.selected = dtInstance.rows({ selected: true }).count();
      });
      dtInstance.on('deselect', function (e, dt, type, indexes ) {
        _this.idUsuario = 0;
        _this.selected = dtInstance.rows({ selected: true }).count();
      });
    });
  }

  inicializarFormulario(): void{
    this.frmFiltroGrilla = this.formBuilder.group({ filterNombre: [''] });
  }
  buildtable(): void{
    this.dtResponsiveOptions = {
      ajax: (_dataTablesParameters: any, callback) => {
          const strFiltro = this.frmFiltroGrilla.controls.filterNombre.value;
          const mensajeError = 'Error al obtener usuarios ';

          this.spinner.show();
          strFiltro === '' ?
          this.sbcCollection = this.usuarioService.obtenerListadoGrilla().subscribe(
            data => {
              callback({ data });
            },
            error => {
              console.log(mensajeError + error);
            }, () => { this.spinner.hide(); }
          )
          :
          this.sbcCollection = this.usuarioService.obtenerByLikeNombre(strFiltro).subscribe(
            data => {
              callback({ data });
            },
            error => {
              console.log(mensajeError + error);
            }, () => { this.spinner.hide(); }
          );
      },
      select: {
        selector: 'td:not(:first-child)'
      },
      searching: true,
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
        { title: 'ID', data: 'idUsuario', width: "4%", visible: false, bSortable: false, className: 'align-middle' },
        { title: 'NOMBRE', data: 'nombre', width: "20%" , bSortable: true, className: 'align-middle'},
        { title: 'USUARIO', data: 'usuario', width: "10%" , bSortable: true, className: 'align-middle'},
        { title: 'ESTADO', width: "5%", data: 'idEstado', bSortable: true, className: 'align-middle',
          render: (data: number) => { return (data == 1) ? '<span class="small theme-bg text-white p-1 estado rounded">ACTIVO</span>' : '<span class="small theme-bg2 text-white p-1 estado rounded">INACTIVO</span>'; } },
        { title: 'PERFIL', data: 'perfil', width: "5%", bSortable: true, className: 'align-middle' },
        { title: 'SEDE', data: 'sede', width: "5%" , bSortable: true, className: 'align-middle'},
        { title: 'USU. REG', data: 'usuarioRegistra', width: "5%", bSortable: true, className: 'align-middle' },
        { title: 'FECH. REG', width: "5%", data: 'fechaRegistra', className: 'align-middle'  },
      ],
      serverSide: false,
      processing: false,
      async: true,
      order: [],
      aaSorting: [],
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
      pageLength: 10,
      "lengthMenu": [[10, 25, 50, 100], [10, 25, 50, 100]]
    };
  }

  obtenerPerfil(): void {
    this.sbcCollectionPerfiles = this.perfilService.obtener().subscribe(
      resultado => {
        this.maestroPerfiles = resultado;
      },
      error => {
        console.log('error en obtener perfil ' + error );
      }
    );
  }
  obtenerSede(): void {
    this.sbcCollectionSede = this.sedeService.obtener().subscribe(
      resultado => this.maestroSedes = resultado,
      error => console.log('error en obtener perfil ' + error));
  }
  usuarioListar(): void {
    this.selected = 0;
    this.dataTable.ajax.reload();
  }
  usuarioNuevo(modal: any): void {
    this.idUsuario = 0;
    this.modalUsuarioDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalUsuarioDatosRef.result.then(result =>  this.usuarioListar());
  }
  usuarioEditar(modal: any): void{
    this.modalUsuarioDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalUsuarioDatosRef.result.then(result =>  this.usuarioListar());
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

