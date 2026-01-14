import {AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { PromocionService } from '../../../shared/services/promocion.services';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { DataTableDirective } from 'angular-datatables';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import {MatBottomSheet} from "@angular/material/bottom-sheet";
declare var $: any;

@Component({
  templateUrl: 'promocion-listado.component.html'
})
export class PromocionListadoComponent implements OnInit, OnDestroy, AfterViewInit {
  frmFiltroGrilla: FormGroup;
  idPromocion: number;
  promocion: string;
  idServicio: number = 0;

  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  // subscriptions
  sbcCollection: Subscription;

  // modales
  modalPromocionDatosRef: NgbModalRef
  modalPromocionPlantillaRef: NgbModalRef
  modalPromocionPrecioRef: NgbModalRef

  // datatable
  @ViewChild(DataTableDirective, { static: false }) datatableElement: DataTableDirective;
  dtResponsiveOptions: any = {};
  dataTable: any;
  selected = 0;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private promocionService: PromocionService,
    private utilsService: UtilsService,
    private formBuilder: FormBuilder,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet
  ) { }

  ngOnInit() {
    this.inicializarFormulario();
    this.buildtable();
  }
  ngOnDestroy(): void {
    // Destroy modal
    if( this.modalPromocionDatosRef ){ this.modalPromocionDatosRef.close(); }
    if( this.modalPromocionPlantillaRef ){ this.modalPromocionPlantillaRef.close(); }
    if( this.modalPromocionPrecioRef ){ this.modalPromocionPrecioRef.close(); }
    // Destroy subscription
    if( this.sbcCollection ){ this.sbcCollection.unsubscribe(); }
    // Destroy bottom sheet
    if( this.bottomSheet ){ this.bottomSheet.ngOnDestroy(); }
    // Destroy datatable
    if(this.dataTable){ this.dataTable.destroy(true);}
  }

  ngAfterViewInit(): void {
    const _this = this;
    this.datatableElement.dtInstance.then((dtInstance: any) => {

      _this.dataTable = dtInstance;

      dtInstance.on('select', function (e, dt, type, indexes )  {
        if ( type === 'row' ) {
          const data = dtInstance.rows('.selected').data()[0];
          _this.idPromocion = data.idPromocion;
          _this.promocion = data.descripcion;
          _this.idServicio = data.idServicio;
          _this.verOpciones();
        }
        _this.selected = dtInstance.rows( { selected: true } ).count();
      });

      dtInstance.on('deselect', function (e, dt, type, indexes ) {
        _this.idPromocion = 0;
        _this.promocion = '';
        _this.idServicio = 0;
        _this.selected = dtInstance.rows( { selected: true } ).count();
      });

   });
}
  inicializarFormulario(): void{
    this.frmFiltroGrilla = this.formBuilder.group({ filterNombre: [''] });
  }

  buildtable() {
    this.dtResponsiveOptions = {
      ajax: (dataTablesParameters: any, callback) => {
        const strFiltro = this.frmFiltroGrilla.controls.filterNombre.value;
        const mensajeError = 'Error al obtener promociones ';
        this.spinner.show();

        strFiltro === '' ?
        this.sbcCollection = this.promocionService.obtener(0).subscribe(
          data => {
            callback({data});
            this.spinner.hide();
          },
          error => {
            console.log(mensajeError + error);
            this.spinner.hide();
          }
        )
        :
        this.sbcCollection = this.promocionService.searchByLikeNombre(strFiltro).subscribe(
          data => {
            callback({data});
            this.spinner.hide();
          },
          error => {
            console.log(mensajeError + error);
            this.spinner.hide();
          }
        );

      },
      select: {
        selector: 'td:not(:first-child)'
      },
      searching: true,
      'columnDefs': [{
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
        { title: 'ID', data: 'idPromocion', width: "4%", visible: false },
        { title: 'PROMOCION', data: 'descripcion', className: "text-right table-active fon-bold-grilla" },
        { title: 'CATEGORIA', data: 'promocionCategoria'},
        { title: 'FECHA INICIO', width: "5%", data: 'fechaInicio' },
        { title: 'FECHA FIN',  width: "5%", data: 'fechaFin' },
        { title: 'SERVICIO', data: 'servicio', width: '100px', render: (data,row,full) => {
            return data ? `<span class="rounded py-1 px-2 text-uppercase text-white small" style="background-color:${full.servicioColor}" >${full.servicio}</span>` : '';
          }},
        { title: 'PROMOCION.BASE', width: "5%", data: 'refDescrip' },
        { title: 'ZONA A USAR', data: 'zonaUsarDes', width: "5%" },
        { title: 'ACTIVO', width: "5%", data: 'activo',
            render: (data: any) => (data == 1) ? '<span class="small theme-bg text-white p-1 estado rounded">ACTIVO</span>' : '<span class="small theme-bg2 text-white p-1 estado rounded">INACTIVO</span>'},
        { title: 'USU. REG', width: "5%", data: 'usuarioRegistra', },
        { title: 'FECH. REG', width: "5%", data: 'fechaRegistra', render: (data: any) => new Date(data).toLocaleString().substring(0, 10) },
        { title: 'ACCESO', width: "5%", data: 'perfilDes' },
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
      order: [[ 0, "desc" ]],
    };
  }
  promocionListar(): void{ this.dataTable.ajax.reload(); }
  nuevoPromocionDatos(modal: any): void{
    this.idPromocion = 0;
    this.promocion = '';
    this.modalPromocionDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPromocionDatosRef.result.then(result => this.promocionListar());
  }
  editarPromocionDatos(modal: any): void{
    if( !this.selected ){
      this.utilsService.mostrarToast('Seleccionar promoción','warning');
      return;
    }
    this.modalPromocionDatosRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPromocionDatosRef.result.then(result => this.promocionListar());
  }
  editarPromocionPlantilla(modal:any): void{
    if( !this.selected ){
      this.utilsService.mostrarToast('Seleccionar promoción','warning');
      return;
    }
    this.modalPromocionPlantillaRef = this.utilsService.abrirModal(modal, 'lg');
    this.modalPromocionPlantillaRef.result.then(result => this.promocionListar());
  }
  editarPromocionPrecio(modal:any): void{
    if( !this.selected ){
      this.utilsService.mostrarToast('Seleccionar promoción','warning');
      return;
    }
    this.modalPromocionPrecioRef = this.utilsService.abrirModal(modal, 'xl');
    this.modalPromocionPrecioRef.result.then(result => this.promocionListar());
  }
  exportarTabla(): void{
    this.dataTable.button(0).trigger();
  }

  // Menu Mobile
  verOpciones(): void{
    if(!this.utilsService.isLargeScreen()){
      this.bottomSheet.open(this.TemplateBottomSheet);
    }
  }
  cerrarOpciones(): void{
    this.bottomSheet.dismiss();
  }
}
