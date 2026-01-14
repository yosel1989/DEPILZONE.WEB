import {Component, OnInit, OnDestroy, ViewChild, TemplateRef} from '@angular/core';
import { DataTableDirective } from 'angular-datatables';
import { MaquinaService } from '../../../shared/services/maquina.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import {MatBottomSheet} from "@angular/material/bottom-sheet";


@Component({
  templateUrl: 'maquina-listado.component.html'
})

export class MaquinaListadoComponent implements OnInit, OnDestroy {


  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  frmFiltroGrilla: FormGroup;
  idMaquina = 0;
  dtResponsiveOptions: any = {};
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  // modal
  modalMaquinaDatosRef: NgbModalRef;

  // Subscriptions
  subscriptionCollection: Subscription;

  // Datatable
  dataTable: any;
  selected = 0;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private maquinaService: MaquinaService,
    private formBuilder: FormBuilder,
    private utilsService: UtilsService,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet
    ) { }

  ngOnInit(): void {
    this.inicializarFormulario();
    this.buildtable();
  }

  ngOnDestroy(): void {
    // Destroy modals
    if( this.modalMaquinaDatosRef ){ this.modalMaquinaDatosRef.close(); }

    // Destroy subscription
    if( this.subscriptionCollection ){ this.subscriptionCollection.unsubscribe(); }

    // Destroy bottom sheet
    if( this.bottomSheet ){ this.bottomSheet.ngOnDestroy(); }

    // Destroy datatable
    if(this.dataTable){ this.dataTable.destroy(true);}
  }

  inicializarFormulario(): void {
    this.frmFiltroGrilla = this.formBuilder.group({
      filterMaquina: ['']
    });
  }

  ngAfterViewInit(): void{
    const self = this;
    this.datatableElement.dtInstance.then((dtInstance: any) => {

      self.dataTable = dtInstance;

      dtInstance.on( 'select', function ( e, dt, type, indexes ) {
        self.selected = dtInstance.rows( { selected: true } ).count() ;
        if ( type === 'row' ) {
          self.idMaquina = dtInstance.rows('.selected').data()[0].id;
        }
      });
      dtInstance.on( 'deselect', function ( e, dt, type, indexes ) {
        self.selected = dtInstance.rows( { selected: true } ).count() ;
      } );

   });
  }

  buildtable(): void{
    this.dtResponsiveOptions = {
      ajax: (dataTablesParameters: any, callback) => {

        const strFiltro = this.frmFiltroGrilla.controls.filterMaquina.value;
        this.spinner.show();
        if (strFiltro === '')
        {
          this.subscriptionCollection = this.maquinaService.obtenerMaquina().subscribe( resultado => {
            callback({
              data : resultado
            });
            this.spinner.hide();
          }, error =>  {
            console.log('Error al obtener maquinas: ' + error);
            this.spinner.hide();
          });
        } else {
          this.subscriptionCollection = this.maquinaService.searchByLikeNombre(strFiltro).subscribe(resultado => {
            callback({
              data: resultado
            });
            this.spinner.hide();
          }, error => {
            console.log('Error al obtener maquinas por filtro: ' + error);
            this.spinner.hide();
          });
        }
      },
      columns: [
        { title: 'ID', data: 'id', width: '4%', visible: false },
        { title: 'DESCRIPCION', data: 'descripcion', width: '20%' },
        { title: 'ESTADO', width: '5%', data: 'idEstado', render: (data) => {
            return data === 1 ? '<span class="small theme-bg text-white p-1 estado rounded">ACTIVO</span>' : '<span class="small theme-bg2 text-white p-1 estado rounded">INACTIVO</span>';
          }
        }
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
      },
      select: true
    };
  }
  maquinaListar(): void {
    this.selected = 0;
    this.dataTable.ajax.reload();
  }
  maquinaNuevo(modal: any): void {
    this.idMaquina = 0;
    this.modalMaquinaDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalMaquinaDatosRef.result.then(result => this.maquinaListar());
  }
  maquinaEditar(modal: any): void {
    this.modalMaquinaDatosRef = this.utilsService.abrirModal(modal, 'md');
    this.modalMaquinaDatosRef.result.then(result => this.maquinaListar());
  }

  exportarExcel(): void{
    this.dataTable.button(0).trigger();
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
