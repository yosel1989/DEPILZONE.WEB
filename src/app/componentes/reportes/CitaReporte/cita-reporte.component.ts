import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild, Inject, PLATFORM_ID, NgZone} from '@angular/core';

import {ReportesService} from '../../../shared/services/reportes-service';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {UtilsService} from '../../../shared/services/funciones/utils.service';

import {NgxSpinnerService} from "ngx-spinner";
import { DatePipe } from '@angular/common';
import {SedeService} from "../../../shared/services/sede.service";
import {Subscription} from "rxjs";
import {RSede} from "../../../shared/interfaces/Response/sede";

import {UsuarioService} from "../../../shared/services/usuario.service";
import {TblCitaReporteComponent} from "./tbl-cita-reporte/tbl-cita-reporte.component";
import {EstadoService} from "../../../shared/services/estado.service";
import {TipoCitaService} from "../../../shared/services/tipo-cita.services";
import {ServicioService} from "../../../shared/services/servicio.service";
import {Servicio} from "../../../shared/models/servicio";
import {CitaReporte} from "../../../shared/models/cita";
import { CitaEstado } from '../../../shared/enumeracion/enums';

@Component({
  templateUrl: 'cita-reporte.component.html' ,
  styleUrls: ['./cita-reporte.component.scss'],
  providers: [DatePipe]
})
export class CitaReporteComponent implements OnInit, OnDestroy, AfterViewInit{

    today: Date;
    formGroup: FormGroup;

    sbcCollectionSede!: Subscription;
    loadingSede = false;
    collectionSede: RSede[] = [];

    collectionData: CitaReporte[] = [];
    submitted = false;

    // Spinner
    rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';
    @ViewChild('tabla') tabla : TblCitaReporteComponent;

    hasValues = false;

    estados: any[] = [];
    servicios: Servicio[] = [];
    tiposCita: any[] = [];

    loading = false;
    CitaEstado= CitaEstado;

    constructor(
      private reporteservice: ReportesService,
      private formBuilder: FormBuilder,
      private utilsService: UtilsService,
      private datePipe: DatePipe,
      private spinner: NgxSpinnerService,
      private sedeService: SedeService,
      private usuarioService: UsuarioService,
      private estadoService: EstadoService,
      private tipoCitaService: TipoCitaService,
      private servicioService: ServicioService
    ) {

      this.today = new Date();

      this.formGroup = this.formBuilder.group({
        fechaDesde: new FormControl(this.datePipe.transform(this.today,'yyyy-MM-dd'), Validators.required),
        fechaHasta: new FormControl(this.datePipe.transform(this.today,'yyyy-MM-dd'), Validators.required),
        idSede: new FormControl(0),
        idEstado: new FormControl(0),
        idServicio: new FormControl(0),
        idTipoCita: new FormControl(0)
      });

      const observer = new IntersectionObserver(
        ([e]) => e.target.classList.toggle('active', e.intersectionRatio < 1),
        {threshold: [1]}
      );

    }

    ngOnInit(): void {
      this.obtenerSedes();
      this.listarEstadosCita();
      this.listarTiposCita();
      this.listarServicio();
    }

    ngAfterViewInit(): void {
      this.tabla._collection.subscribe((res: CitaReporte[]) => {
        this.collectionData = res;
        this.hasValues = !!res.length;
      });
      this.tabla._loading.subscribe((res: boolean) => {
        this.loading = res;
      });
    }

    ngOnDestroy(): void {
      if(this.sbcCollectionSede){ this.sbcCollectionSede.unsubscribe(); }
    }

    get f(): any{
      return this.formGroup.controls;
    }

    // Obtener data
    obtenerSedes(): void{
      this.loadingSede = true;
      this.sbcCollectionSede = this.sedeService.obtener().subscribe((res: any[]) => {
        const collection: RSede[] = [];
        res.forEach((el) => {
          const sede: RSede = {
            id: el.idSede,
            nombre: el.nombre
          };
          collection.push(sede);
        });

        this.collectionSede = collection;
      }, error => {
        console.log(error);
      }, () => {
        this.loadingSede = false;
      });
    }

    listarEstadosCita(): void{
      this.estadoService.obtenerEstadoByEntidad('Cita').subscribe((res) => {
        this.estados = res;
      }, error => {
        console.log(error);
      })
    }

    listarTiposCita(): void{
      this.tipoCitaService.obtenerTipoCita().subscribe((res) => {
        this.tiposCita = res;
        // console.log(res);
      }, error => {
        console.log(error);
      })
    }

    listarServicio(): void{
      this.servicioService.listarByEstado(1).subscribe((res) => {
        this.servicios = res;
        // console.log(res);
      }, error => {
        console.log(error);
      })
    }

    // On Submit
    obtenerReporte(): void{

      this.submitted = false;

      if( this.formGroup.invalid ){
        this.utilsService.mostrarToast('Seleccionar rango de fechas','error');
        return;
      }

      this.tabla.dataTable.ajax.reload();

    }


    exportar(): void{
      this.tabla.dataTable.button(0).trigger();
    }

    // Getters
    get totalCitas(): number{
      return this.collectionData.length;
    }
    totalCitasEstado(idEstado: number): number{
      return this.collectionData.filter(x => x.idEstado === idEstado).length;
    }

}



