import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { Subscription } from 'rxjs';
import {SedeService} from "../../shared/services/sede.service";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import { DatePipe } from '@angular/common';
import {IncidenciaTablaComponent} from "./incidencia-tabla/incidencia-tabla.component";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {IncidenciaModalComponent} from "./incidencia-modal/incidencia-modal.component";
import { ClienteIncidencia } from 'src/app/shared/models/cliente-incidencia';

@Component({
  templateUrl: './incidencia.component.html',
  styleUrls: ['./incidencia.component.scss']
})
export class IncidenciaComponent implements OnInit, AfterViewInit, OnDestroy {

  formGroup: FormGroup;

  sedes: any[] = [];
  selected = false;

  // susbscription
  sbcSedes: Subscription;

  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  @ViewChild('tabla') tabla: IncidenciaTablaComponent;
  collection: ClienteIncidencia[] = [];
  sede = 'Todos';

  constructor(
    private sedeService: SedeService,
    private formBuild: FormBuilder,
    private datePipe: DatePipe,
    private modalService: NgbModal
  ) {
    this.formGroup = this.formBuild.group({
      idSede: new FormControl(0, Validators.required),
      fechaDesde: new FormControl(this.datePipe.transform(new Date,'yyyy-MM-dd'), Validators.required),
      fechaHasta: new FormControl(this.datePipe.transform(new Date,'yyyy-MM-dd'), Validators.required)
    })
  }

  ngOnInit(): void {
    this.collectionSede();
  }

  ngAfterViewInit(): void {
    this.tabla?.selected.subscribe((res: boolean) => {
      this.selected = res;
    });
    this.tabla?.collection.subscribe((res) =>{
        this.collection = res;
      }
    )
  }

  ngOnDestroy(): void {
    this.sbcSedes?.unsubscribe();
  }

  // data
  collectionSede(): void{
    this.sbcSedes = this.sedeService.obtener().subscribe((res) => {
      this.sedes = res;
    }, error => {
      console.log(error);
    })
  }

  // buttons event
  buscar(): void{
    this.sede = this.f.idSede.value ? this.sedes.find(x => x.idSede === parseInt(this.f.idSede.value,10) )?.nombre : 'Todos';

    // console.log(this.sede);
    this.tabla.reload();
  }
  nuevo(): void{
    const modalRef = this.modalService.open(IncidenciaModalComponent,{
      size: 'lg'
    });
    modalRef.result.then((res: boolean) =>{
      if(res){
        this.tabla.reload();
      }
    });
  }
  exportar(): void{
    this.tabla.export();
  }
  editar(): void{

  }

  // getters
  get f(): any{
    return this.formGroup.controls;
  }
}
