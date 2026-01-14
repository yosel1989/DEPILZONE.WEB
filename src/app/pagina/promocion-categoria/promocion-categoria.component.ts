import {Component, OnInit, OnDestroy, ViewChild, TemplateRef, AfterViewInit} from '@angular/core';
import { DataTableDirective } from 'angular-datatables';
import { FormGroup, FormBuilder } from '@angular/forms';
import {NgbModal, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import {MatBottomSheet} from "@angular/material/bottom-sheet";
import {PromocionCategoriaService} from "../../shared/services/promocion-categoria.service";
import { DatePipe } from '@angular/common';
import { UtilsService } from 'src/app/shared/services/funciones/utils.service';
import {MdlPromocionCategoriaComponent} from "../../componentes/modals/mdl-promocion-categoria/mdl-promocion-categoria.component";
import {PromocionCategoria} from "../../shared/models/promocion";


@Component({
  templateUrl: 'promocion-categoria.component.html'
})

export class PromocionCategoriaComponent implements OnInit, AfterViewInit, OnDestroy {


  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  frmFiltroGrilla: FormGroup;
  idMaquina = 0;
  dtResponsiveOptions: any = {};
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';
  selected: PromocionCategoria | null = null;

  // modal
  modalMaquinaDatosRef: NgbModalRef;

  // Subscriptions
  subscriptionCollection: Subscription;

  // Datatable
  dataTable: any;

  @ViewChild('menuMovil') TemplateBottomSheet: TemplateRef<any>;

  constructor(
    private api: PromocionCategoriaService,
    private formBuilder: FormBuilder,
    private utilsService: UtilsService,
    private spinner: NgxSpinnerService,
    private bottomSheet: MatBottomSheet,
    private datePipe: DatePipe,
    private modalService: NgbModal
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

      dtInstance.on( 'select',  ( e, dt, type, indexes ) => {
        self.selected = dtInstance.rows( { selected: true } ).count() ;
        if ( type === 'row' ) {
          self.idMaquina = dtInstance.rows('.selected').data()[0].id;
          this.selected = dtInstance.rows('.selected').data()[0];
        }
      });
      dtInstance.on( 'deselect', ( e, dt, type, indexes ) => {
        self.selected = dtInstance.rows( { selected: true } ).count() ;
        this.selected = null;
      } );

   });
  }

  buildtable(): void{
    this.dtResponsiveOptions = {
      ajax: (dataTablesParameters: any, callback) => {

        const strFiltro = this.frmFiltroGrilla.controls.filterMaquina.value;
        this.spinner.show();
        this.subscriptionCollection = this.api.listar().subscribe( resultado => {
          callback({
            data : resultado
          });
          this.spinner.hide();
        }, error =>  {
          console.log('Error al obtener categorias: ' + error);
          this.spinner.hide();
        });
      },
      columns: [
        { title: 'ID', data: 'id', width: '4%', visible: false },
        { title: 'NOMBRE', data: 'nombre', class: 'text-uppercase'},
        { title: 'F. REGISTRO', data: 'fechaRegistro', width: '100px' , render: (data: Date) => {
            return this.datePipe.transform(data, 'dd-MM-yyyy');
          }},
        { title: 'U. REGISTRO', data: 'usuarioRegistro', width: '100px' },
        { title: 'F. MODIFICO', data: 'fechaModifico', width: '100px' , render: (data: Date | null) => {
          return data ? this.datePipe.transform(data, 'dd-MM-yyyy') : null;
        }},
        { title: 'U. MODIFICO', data: 'usuarioModifico', width: '100px'},
        { title: 'ESTADO', width: '100px', data: 'idEstado', render: (data) => {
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
  showList(): void {
    this.dataTable.ajax.reload();
  }
  onCreate(): void {
    const modalRef = this.modalService.open(MdlPromocionCategoriaComponent);
    modalRef.result.then((res: boolean) => {
      if(res){
        this.showList();
      }
    })
  }
  onEdit(): void {
    const modalRef = this.modalService.open(MdlPromocionCategoriaComponent);
    modalRef.componentInstance.categoria = this.selected;
    modalRef.result.then((res: boolean) => {
      if(res){
        this.showList();
      }
    })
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
