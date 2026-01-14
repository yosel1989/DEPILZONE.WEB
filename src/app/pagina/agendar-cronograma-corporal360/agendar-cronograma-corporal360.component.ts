import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {NavBarService} from "../../shared/services/nav-bar.service";
import {NavBarOption} from "../../shared/models/nav-bar";
import {ClienteService} from "../../shared/services/cliente.service";
import {Cliente} from "../../shared/models/cliente";
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {TipoClienteService} from "../../shared/services/tipocliente.services";
import {SedeService} from "../../shared/services/sede.service";
import {TecnologiaService} from "../../shared/services/tecnologia.service";
import {Tecnologia} from "../../shared/models/tecnologia";
import {TipoCitaService} from "../../shared/services/tipo-cita.services";
import {ServicioService} from "../../shared/services/servicio.service";
import {Servicio} from "../../shared/models/servicio";
import {ZonaCorporalService} from "../../shared/services/zona-corporal.service";
import {BoxWeek} from "../../shared/models/box";

import Swal from "sweetalert2";

import Spain from 'flatpickr/dist/l10n/es';
import {FlatpickrOptions} from "ng2-flatpickr";
import {DatePipe} from "@angular/common";
import {NgbDropdown} from "@ng-bootstrap/ng-bootstrap";
import {UtilsService} from "../../shared/services/funciones/utils.service";
import {
  TblCronogramaCorporal360Component
} from "../../componentes/tables/tbl-cronograma-corporal360/tbl-cronograma-corporal360.component";

@Component({
  selector: 'app-agendar-cronograma-corporal360',
  templateUrl: './agendar-cronograma-corporal360.component.html',
  styleUrls: ['./agendar-cronograma-corporal360.component.scss']
})
export class AgendarCronogramaCorporal360Component implements OnInit, OnDestroy {

  @ViewChild('tabla') tabla: TblCronogramaCorporal360Component;
  @ViewChild('flatpickr') flatpickr;

  Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    onOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer)
      toast.addEventListener('mouseleave', Swal.resumeTimer)
    }
  });

  submitted = false;
  frmGroup: FormGroup;

  cliente: Cliente | null = null;
  tiposCliente: any[] = [];
  sedes: any[] = [];
  tecnologias: Tecnologia[] = [];
  tiposCita: any[] = [];
  servicios: Servicio[] = [];
  zonas: any[] = [];

  ldCliente = true;
  ldTipoCliente = true;
  ldSede = true;
  ldTecnologia = true;
  ldTipoCita = true;
  ldServicio = true;
  ldZonas = true;

  rangeValue: { from: Date; to: Date } = {
    from: new Date(),
    to: (new Date() as any)['fp_incr'](10)
  };

  flatOptions: FlatpickrOptions = {
    locale: Spain.es,
    mode: 'range',
    altFormat: 'd/m/Y',
    dateFormat: 'd.m.Y',
    altInput: true,
    altInputClass: 'form-control form-control-solid form-control-sm text-center'
  };

  frmRange: FormGroup;
  submittedWeek: boolean;
  rangoFechas: Date[] = [];


  constructor(
    private activateRoute: ActivatedRoute,
    private navBarService: NavBarService,
    private clienteService: ClienteService,
    private activatedRoute: ActivatedRoute,
    private frmBuilder: FormBuilder,
    private clienteTipoService: TipoClienteService,
    private sedeService: SedeService,
    private tecnologiaService: TecnologiaService,
    private tipoCitaService: TipoCitaService,
    private servicioService: ServicioService,
    private zonaService: ZonaCorporalService,
    private datePipe: DatePipe,
    private utilService: UtilsService
  ) {
    this.initForm();
    this.initFormRange();
  }

  ngOnInit(): void {
    this.obtenerCliente();
    this.obtenerTipoCliente();
    this.obtenerSedes();
    this.obtenerTecnologias();
    this.obtenerTiposCita();
    this.obtenerServicios();

    this.navBarService.setShowNavBarTop(true);
    this.drawOptions();

  }

  ngOnDestroy(): void {
    this.navBarService.setShowNavBarTop(false);
  }

  // form
  initForm(): void{
    this.frmGroup = this.frmBuilder.group({
      cliente: new FormControl(null, Validators.required),
      documento: new FormControl(null),
      telefono: new FormControl(null),
      idTipoCliente: new FormControl('', Validators.required),
      idSede: new FormControl('', Validators.required),
      idTecnologia: new FormControl('', Validators.required),
      idTipoCita: new FormControl('', Validators.required),
      idZona: new FormControl('', Validators.required),
      idServicio: new FormControl({value: 3, disabled: true}, Validators.required)
    });
    this.frmGroup.get('idServicio').valueChanges.subscribe((res) => {
      this.frmGroup.get('idZona').patchValue('');
      if(res){
        this.obtenerZonasPorServicioGenero(this.cliente.idGenero, parseInt(res, 10));
      }
    });
  }
  initFormRange(): void{
    this.frmRange = this.frmBuilder.group({
      range: new FormControl([])
    });
    this.frmRange.get('range').valueChanges.subscribe((res: Date[]) => {
      this.rangoFechas = res;
    });
  }

  drawOptions(): void{
    const options: NavBarOption[] = [
      {
        text: 'Registrar',
        type: 'button',
        class: 'btn sbtn btn-primary mr-2 d-flex',
        disabled: false,
        onClick : () => {
          this.onCreate();
        },
        icon: 'floppy-disk',
        iconType: 'light',
        visible: true,
        items: []
      },
      {
        text: 'Editar',
        type: 'button',
        class: 'btn sbtn btn-warning text-white mr-2 d-flex',
        disabled: false,
        onClick : () => {
          alert('Editar');
        },
        icon: 'calendar-pen',
        iconType: 'light',
        visible: true,
        items: []
      },
      {
        text: 'Horario',
        type: 'button',
        class: 'btn sbtn btn-primary text-white d-flex mr-2',
        disabled: false,
        onClick : () => {
          alert('Editar');
        },
        icon: 'calendar-clock',
        iconType: 'light',
        visible: true,
        items: []
      },
      {
        text: 'Estado',
        type: 'dropdown',
        class: 'btn sbtn btn-primary text-white d-flex',
        disabled: false,
        onClick : () => {

        },
        icon: 'calendar-star',
        iconType: 'light',
        visible: true,
        items: [
          {
            text: 'Confirmar',
            type: 'button',
            class: 'btn sbtn btn-primary text-white d-flex mr-2',
            disabled: false,
            onClick : () => {
              alert('Editar');
            },
            icon: 'calendar-clock',
            iconType: 'light',
            visible: true,
            items: []
          },{
            text: 'Atender',
            type: 'button',
            class: 'btn sbtn btn-primary text-white d-flex mr-2',
            disabled: false,
            onClick : () => {
              alert('Editar');
            },
            icon: 'calendar-clock',
            iconType: 'light',
            visible: true,
            items: []
          },{
            text: 'Cancelar',
            type: 'button',
            class: 'btn sbtn btn-primary text-white d-flex mr-2',
            disabled: false,
            onClick : () => {
              alert('Editar');
            },
            icon: 'calendar-clock',
            iconType: 'light',
            visible: true,
            items: []
          },{
            text: 'Anular',
            type: 'button',
            class: 'btn sbtn btn-primary text-white d-flex mr-2',
            disabled: false,
            onClick : () => {
              alert('Editar');
            },
            icon: 'calendar-clock',
            iconType: 'light',
            visible: true,
            items: []
          },{
            text: 'Pendiente',
            type: 'button',
            class: 'btn sbtn btn-primary text-white d-flex mr-2',
            disabled: false,
            onClick : () => {
              alert('Editar');
            },
            icon: 'calendar-clock',
            iconType: 'light',
            visible: true,
            items: []
          }
        ]
      },
    ];

    this.navBarService.setNavbarOptions(options);
  }

  onCreate(): void{
    Swal.fire({
      title: `Agendar Cronograma`,
      text: 'Desea agendar el cronograma de cita?',
      icon: 'question',
      buttonsStyling: false,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      showCancelButton: true,
      customClass: {
        confirmButton: 'btn sbtn btn-primary btn-active-primary popins',
        cancelButton: 'btn sbtn btn-light popins mr-2',
      },
      reverseButtons: true
    }).then( (result) => {
      if (result.value) {
        this.submitted = true;
        this.validarFormulario();
        this.validarFechas();
        this.create();
      }
    });
  }

  // data
  obtenerCliente(): void{
    this.ldCliente = true;
    const parametro = this.activatedRoute.snapshot.params;
    const idCliente = parseInt(parametro.idcliente, 10);
    this.clienteService.obtenerById(idCliente).subscribe((res: any) => {
      // console.log(res);
      const cliente = new Cliente();
      cliente.id = res.id;
      cliente.nombres = res.nombres;
      cliente.apellidos = res.apellidos;
      cliente.documento = res.documento;
      cliente.telefono1 = res.celular1;
      cliente.telefono2 = res.celular2;
      cliente.idGenero = res.idGenero;
      this.cliente = cliente;
      this.frmGroup.patchValue({
        cliente: res.nombres + ' ' + res.apellidos,
        documento: res.documento,
        telefono: res.celular1 + ' - ' + res.celular2,
      });

      const idGenero = res.idGenero ? res.idGenero : 0;
      this.ldCliente = false;
      this.obtenerZonasPorServicioGenero(idGenero, 3);
    }, error => {
      console.log(error);
      this.ldCliente = false;
    });
  }

  obtenerTipoCliente(): void {
    this.ldTipoCliente = true;
    this.clienteTipoService.obtenerTipoCliente().subscribe((res: object[]) => {
      // console.log(res);
      this.tiposCliente = res;
      this.ldTipoCliente = false;
    }, error => {
      console.log(error);
      this.ldTipoCliente = false;
    });
  }

  obtenerSedes(): void{
    this.ldSede = true;
    this.sedeService.obtener().subscribe((res: object[]) => {
      // console.log(res);
      this.sedes = res;
      this.ldSede = false;
    }, error => {
      console.log(error);
      this.ldSede = false;
    })
  }

  obtenerTecnologias(): void{
    this.ldTecnologia = true;
    this.tecnologiaService.listarByServicio(3).subscribe((res: Tecnologia[]) => {
      // console.log(res);
      this.tecnologias = res;
      this.ldTecnologia = false;
    }, error => {
      console.log(error);
      this.ldTecnologia = false;
    })
  }

  obtenerTiposCita(): void{
    this.ldTipoCita = true;
    this.tipoCitaService.obtenerTipoCita().subscribe((res: object[]) => {
      // console.log(res);
      this.tiposCita = res;
      this.ldTipoCita = false;
    }, error => {
      console.log(error);
      this.ldTipoCita = false;
    });
  }

  obtenerServicios(): void{
    this.ldServicio = true;
    this.servicioService.listarByEstado(1).subscribe((res: Servicio[]) => {
      // console.log(res);
      this.servicios = res;
      this.ldServicio = false;
    }, error => {
      console.log(error);
      this.ldServicio = false;
    });
  }

  obtenerZonasPorServicioGenero(idGenero: number, idServicio: number): void{
    this.ldZonas = true;
    this.zonaService.zonaCorporalByGeneroByServicioListar(idGenero, idServicio).subscribe((res: any[]) => {
      // console.log(res);
      this.zonas = res;
      this.ldZonas = false;
    }, error => {
      console.log(error);
      this.ldZonas = false;
    });
  }


  // validators
  validarFormulario(): void{
    if(this.f.idSede.invalid){
      this.utilService.mostrarToast('Seleccionar sede', 'warning');
      return;
    }
    if(this.f.idServicio.invalid){
      this.utilService.mostrarToast('Seleccionar servicio', 'warning');
      return;
    }
    if(this.f.idZona.invalid){
      this.utilService.mostrarToast('Seleccionar zona', 'warning');
      return;
    }
    if(this.f.idTipoCliente.invalid){
      this.utilService.mostrarToast('Seleccionar tipo de cliente', 'warning');
      return;
    }
  }
  validarFechas(): void{
    if(!this.tabla.weeks.length){
      this.utilService.mostrarToast('Agregar semanas al cronograma', 'warning');
      return;
    }
  }

  // getters
  get f(): any{
    return this.frmGroup.controls;
  }

  get model(): any{
    return {
      id: '',
      idCliente: this.cliente.id,
      idServicio: parseInt(this.f.idServicio.value, 10),
      idTipoCliente: parseInt(this.f.idTipoCliente.value, 10),
      idSede: parseInt(this.f.idSede.value, 10),
      citas: this.tabla.weeks
    }
  }





  // form

  create(): void{
    console.log(this.model);
  }


  onSubmitRange(dropdown: NgbDropdown): void{
    if(this.frmRange.invalid){
      this.Toast.fire({
        icon: 'error',
        title: 'Debe seleccionar el rango de fecha'
      });
      return;
    }

    if( this.rangoFechas.length !== 2 ){
      this.Toast.fire({
        icon: 'error',
        title: 'Debe seleccionar el rango de fecha'
      });
      return;
    }

    const fechaDesde = new Date(this.rangoFechas[0]);
    const fechaHasta = new Date(this.rangoFechas[1]);

    if(fechaDesde.getDay() !== 1){
      this.Toast.fire({
        icon: 'error',
        title: 'La semana debe comenzar con el día Lunes'
      });
      return;
    }

    if(fechaHasta.getDay() !== 0){
      this.Toast.fire({
        icon: 'error',
        title: 'La semana debe terminar con el día Domingo'
      });
      return;
    }

    const lastDate = new Date(fechaDesde.setDate(fechaDesde.getDate() + 6));
    if( this.datePipe.transform(lastDate, 'yyyy-MM-dd') !== this.datePipe.transform(fechaHasta, 'yyyy-MM-dd') ){
      this.Toast.fire({
        icon: 'error',
        title: 'Los días deben ser de la misma semana'
      });
      return;
    }

    // Verificar si ya existe la semana seleccionada
    const encontrado = this.tabla.weeks.length ?  this.tabla.weeks.find((x: BoxWeek[]) => this.datePipe.transform(x[0].date, 'yyyy-MM-dd') === this.datePipe.transform(this.rangoFechas[0], 'yyyy-MM-dd') ) : null;
    // console.log(encontrado);
    if(encontrado){
      this.Toast.fire({
        icon: 'error',
        title: 'La semana ya se encuentra registrada'
      });
      return;
    }

    // console.log(this.rangoFechas);
      const week : BoxWeek[] = [];
      let loop: Date = this.rangoFechas[0];
      while (loop <= this.rangoFechas[1]) {

        // console.log(loop);
        const day = new BoxWeek();
        day.date = new Date(loop);
        week.push(day);
        let newDate = loop.setDate(loop.getDate() + 1);
        loop = new Date(newDate);


      }
      // this.tabla.weeks.push(week);
      this.tabla.pushWeek(week);

    this.frmRange.patchValue({
      range: []
    });
    // console.log(this.flatpickr);
    dropdown.close();

  }
  // async addWeek(): Promise<void>{
  //
  //   this.submittedWeek = true;
  //   if(this.frmRange.invalid){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'Debe seleccionar el rango de fecha'
  //     });
  //     return;
  //   }
  //
  //   const fechaDesde = new Date(this.datePipe.transform(this.fw.fechaDesde.value,'short'));
  //   const fechaHasta = new Date(this.datePipe.transform(this.fw.fechaHasta.value,'short'));
  //
  //   if(fechaDesde.getDay() !== 1){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana debe comenzar con un día Lunes'
  //     });
  //     return;
  //   }
  //
  //   if(fechaHasta.getDay() !== 0){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana debe terminar con un día Domingo'
  //     });
  //     return;
  //   }
  //
  //   const lastDate = new Date(fechaDesde.setDate(fechaDesde.getDate() + 6));
  //   if( this.datePipe.transform(lastDate, 'yyyy-MM-dd') !== this.datePipe.transform(fechaHasta, 'yyyy-MM-dd') ){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'Los días deben ser de la misma semana'
  //     });
  //     return;
  //   }
  //
  //
  //   // Verificar si ya existe la semana seleccionada
  //   const encontrado = this.weeks.length ?  this.weeks.find((x: BoxWeek[]) => this.datePipe.transform(x[0].date, 'yyyy-MM-dd') === this.datePipe.transform(this.fw.fechaDesde.value, 'yyyy-MM-dd') ) : null;
  //   console.log(encontrado);
  //   if(encontrado){
  //     this.Toast.fire({
  //       icon: 'error',
  //       title: 'La semana ya se encuentra registrada'
  //     });
  //     return;
  //   }
  //
  //   // console.log(this.datePipe.transform(this.fw.fechaDesde.value,'full'), this.datePipe.transform(this.fw.fechaHasta.value,'full'));
  //
  //   const week : BoxWeek[] = [];
  //   let loop = new Date(this.datePipe.transform(this.fw.fechaDesde.value,'short'));
  //   while (loop <= new Date(this.datePipe.transform(this.fw.fechaHasta.value,'short'))) {
  //
  //     // console.log(loop);
  //     const day = new BoxWeek();
  //     day.date = new Date(loop);
  //     week.push(day);
  //     let newDate = loop.setDate(loop.getDate() + 1);
  //     loop = new Date(newDate);
  //
  //   }
  //   this.weeks.push(week);
  //
  //   // console.log(this.weeks);
  //
  //   dropdownWeek.hide();
  //
  // }


}
