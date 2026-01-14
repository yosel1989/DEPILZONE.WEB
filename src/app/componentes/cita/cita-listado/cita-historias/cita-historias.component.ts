import {AfterViewInit, Component, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {NgbModalRef} from "@ng-bootstrap/ng-bootstrap";
import {UtilsService} from "../../../../shared/services/funciones/utils.service";
import { DataTableDirective } from 'angular-datatables';
import {Estado} from "../../../../shared/interfaces/estado";
import {EstadoService} from "../../../../shared/services/estado.service";
import { Subscription } from 'rxjs';
declare var $: any;

@Component({
  selector: 'app-cita-historias',
  templateUrl: './cita-historias.component.html',
  styleUrls: ['./cita-historias.component.scss']
})
export class CitaHistoriasComponent implements OnInit, AfterViewInit, OnDestroy {


  @Input() modal: NgbModalRef;
  @Input() citas: any[];

  estados: Estado[] = [];

  // Datatable
  dtResponsiveOptions: any = {};
  @ViewChild(DataTableDirective, {static: false})
  datatableElement: DataTableDirective;

  // Subscription
  sbcCollectionEstados: Subscription;

  constructor(
    private utilsService: UtilsService,
    private estadoService: EstadoService
  ) {

  }

  ngOnInit(): void {
    this.obtenerListaEstados();
    this.citas = this.citas.filter((c => c.numeroHistoria.trim() !=='' ));
    const buttonCommon = {
      exportOptions: {
        format: {
          body: function ( data, row, column, node ) {
            // Strip $ from salary column to make it numeric
            return data;
          }
        }
      }
    };
    this.dtResponsiveOptions = {
      orderCellsTop: false,
      pageLength: 10,
      autoWidth: false,
      responsive: false,
      select: true,
      searching: true,
      ordering: false,
      language: this.utilsService.datatableIdioma,
      // Declare the use of the extension in the dom parameter
      dom: '<"mb-3 d-flex"B><"mb-3 d-flex"l>r<"table-responsive"t>ip',
      buttons: {
        buttons: [
        {
          extend: 'excelHtml5',
          autoFilter: true,
          text: 'Excel',
          title: 'Historial Clinico',
          exportOptions: {
            modifier: {
              page: 'all'
            },
            format: {
              header: function (data, columnIdx) {
                const headers: string[] = ['','Historia','Cliente','Estado']
                return headers[columnIdx];
              }
            }
          }
        }],
        dom: {
          button: { className: "btn btn-sm btn-primary"},
          buttonLiner: { tag: null }
        }
      }
    };
  }

  ngOnDestroy(): void {
    if( this.sbcCollectionEstados ){ this.sbcCollectionEstados.unsubscribe(); }
  }

  ngAfterViewInit(): void {

    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {

      dtInstance.columns().every(function () {
        const that = this;

        $('input', this.header()).on('keyup change clear', function () {
          if (that.search() !== this['value']) {
            that
              .search(this['value'])
              .draw();
          }
        });

        $('select', this.header()).on('change', function () {
          if (that.search() !== this['value']) {
            that
              .search(this['value'])
              .draw();
          }
        });

      });



      /*         $('select', this.header()).on('change', function () {
          if (that.search() !== this['value']) {
            that
              .search(this['value'])
              .draw();
          }
        }); */
    });
  }

  obtenerListaEstados(): void{
    this.sbcCollectionEstados = this.estadoService.obtenerEstadoByEntidad('Cita').subscribe((res)=>{
      res.map( (e) => {
        this.estados.push({
          id: e.id,
          name: e.descripcion
        })
      });
    });
  }

  cerrarModal(): void {
    this.modal.close();
  }

}
