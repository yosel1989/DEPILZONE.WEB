  import {Component, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { UsuarioService } from 'src/app/shared/services/usuario.service';
import { UtilsService } from '../../../shared/services/funciones/utils.service';
import { DataTableDirective } from 'angular-datatables';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Usuario } from 'src/app/shared/models/usuario';
import { CitaAsignadaService } from '../../../shared/services/cita-asignada.service';
import { NgxSpinnerService } from 'ngx-spinner';
  import {Subscription} from "rxjs";
  import {PreferenteService} from "../../../shared/services/preferente.service";
  import {PreferenteAsignarLista} from "../../../shared/models/preferente.model";

  import Swal from 'sweetalert2';

@Component({
  selector: 'app-preferente-asignar-operador',
  templateUrl: './preferente-asignar-operador.component.html',
  styleUrls: ['./preferente-asignar-operador.component.scss'],
  providers: [DatePipe]
})
export class PreferenteAsignarOperadorComponent implements OnInit, OnDestroy {
  @Input() modal: NgbModalRef;
  @Input() idUsuarioReasignacion: number = 0;
  @Input() nombreReasignado?: string = '';

  frmOperadores: FormGroup;
  usuarioActual: Usuario;

  maestroPreferentes: any[] = [];
  maestroUsuario: any[] = [];

  preferentesSeleccionados: any = [];
  usuariosSeleccionados: any = []
  preferenteAsignados: any = [];

  reloadBD: boolean = true;
  seleccionTodo: boolean = false;
  asignado: boolean = false;

  numPreferentesSeleccionadas = 0;
  numOperadorasSeleccionadas = 0;

  titulo = '';

  today = new Date();

  modoAsignacion = [
    {id: 0, descripcion: 'Todos'},
    {id: 1, descripcion: 'Dia siguiente'},
    {id: 2, descripcion: 'Semana siguiente'}
  ]
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';


  // Datatable
  dtResponsiveOptionsUsuario: any = {};
  dtResponsivePreferentes: any = {};
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  selectedUsuario = 0;
  selectedCita = 0;

  // Subscribes
  sbcObtenerUsuario: Subscription;
  sbcPreferentesObtener: Subscription;
  sbcObtenerReasignadoByUsuario: Subscription;
  sbcAsignarPreferenteLista: Subscription;


  // Filtro
  filtro: any = {
    desde: '',
    hasta: '',
    estado: 0,
    teleoperador: 0,
    medioContacto: 0,
    usuarioId: 0
  }

  submitted = false;

  constructor(
    private usuarioService: UsuarioService,
    private utilsService: UtilsService,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private citaAsignadaService: CitaAsignadaService,
    private preferenteService: PreferenteService,
    private spinner: NgxSpinnerService
  ) {
  }

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.filtro.usuarioId = this.usuarioActual.idUsuario;
    this.inicializarFormulario();
    this.buildtableUsuario();
    this.buildtablePreferentes();
  }

  ngOnDestroy(): void {
    // Destroy Subscriptions
    if( this.sbcObtenerUsuario ){ this.sbcObtenerUsuario.unsubscribe(); }
    if( this.sbcPreferentesObtener ){ this.sbcPreferentesObtener.unsubscribe(); }
    if( this.sbcObtenerReasignadoByUsuario ){ this.sbcObtenerReasignadoByUsuario.unsubscribe(); }
    if( this.sbcAsignarPreferenteLista ){ this.sbcAsignarPreferenteLista.unsubscribe(); }
  }

  inicializarFormulario() : void {
    this.numPreferentesSeleccionadas = this.preferentesSeleccionados.length;
    this.numOperadorasSeleccionadas = this.usuariosSeleccionados.length;

    const today = new Date();
    // console.log(today);

    this.frmOperadores = this.formBuilder.group({
      asignados: [0],
      fechaCita: [this.datePipe.transform(today, 'yyyy-MM-dd'), Validators.required],
      fechaFin: [this.datePipe.transform(today, 'yyyy-MM-dd'), Validators.required],
      sinAsignar: [false]
    });

    if(this.idUsuarioReasignacion == 0) {
      this.modoAsignacion = this.modoAsignacion.filter(f => f.id != 0);
    }
  }

  obtenerCitas(): void {
    this.submitted = true;

    if( this.frmOperadores.controls.fechaCita.invalid || this.frmOperadores.controls.fechaFin.invalid ){
      this.utilsService.mostrarToast('Debe seleccionar el rango de fechas','warning');
      return;
    }

    this.reloadBD = true;
    this.seleccionTodo = false;
    this.preferenteAsignados = [];
    $('.table-cita').DataTable().ajax.reload();
    $('.table-usuario').DataTable().ajax.reload();
  }

  buildtableUsuario(): void{
    this.dtResponsiveOptionsUsuario = {
      ajax: (_dataTablesParameters: any, callback) => {
        if(this.reloadBD) {
          this.sbcObtenerUsuario = this.usuarioService.obtenerParaPreferentes().subscribe(
            data => {
              this.maestroUsuario = data.data;
              this.maestroUsuario.forEach((a: any)  => { a.numPreferentes = 0, a.seleccionado = false });
              callback({ data: this.maestroUsuario });
          },
            error => console.log('Error al obtener los usuarios/operadores' + error))
        } else {
          callback({ data: this.maestroUsuario });
        }
      },
      columns: [
        { title: 'NOMBRE', data: 'nombre', width: "20%"
          , render: (data, type, row) => {
              return `<div class="checkbox d-inline">
                        <input type="checkbox" name="checkbox-usuario" id="usuario-${row.idUsuario}" ${ row.seleccionado ? 'checked': ''}>
                        <label for="usuario-${row.idUsuario}" class="cr"  style="font-size:11px;">${row.nombre} - (${row.usuario})</label>
                      </div>`; }
        },
        { title: 'CITAS', data: 'numPreferentes', width: "5%", visible: true
          , render: (data, type, row) => {
            return `<div style="text-align:right;"><label style="font-size:11px;">${row.numPreferentes}</label></div>`; }
        },
      ],
      rowCallback: (row: Node, data: any | Object, index: number) => {

        $('td', row).off('click');
        $('td', row).on(
          'click', () => {
            this.usuariosSeleccionados = $('.table-usuario').DataTable().rows().nodes().$('input:checked');
            this.numOperadorasSeleccionadas = this.usuariosSeleccionados.length

            //limpiar seleccion anterior seleccionado = 0;
            this.maestroUsuario.forEach((a: any)  => { a.numPreferentes = 0, a.seleccionado = false });

            for(var i = 0; i < this.usuariosSeleccionados.length; i++) {
              const input = this.usuariosSeleccionados[i] as HTMLInputElement;
              const idUsuario = parseInt(input.getAttribute('id').split('-')[1], 10);
              this.maestroUsuario.find(x => x.idUsuario == idUsuario).seleccionado = true;
            }
          }
        );
        return row;
      },
      serverSide: false,
      processing: false,
      async: true,
      buttons: [ 'excel' ],
      language: this.utilsService.datatableIdioma,
      autoWidth: false,
      bLengthChange: false
    };
  }
  buildtablePreferentes(): void{
    this.dtResponsivePreferentes = {
      ajax: (_dataTablesParameters: any, callback) => {

        const fecha = this.f.fechaCita.value;
        const fechaFin = this.f.fechaFin.value;
        this.filtro.desde = fecha;
        this.filtro.hasta = fechaFin;

        this.spinner.show();
        if(this.reloadBD){
            if(this.idUsuarioReasignacion == 0) {
              this.titulo = 'Asignación de preferentes';

              this.sbcPreferentesObtener = this.preferenteService.preferenteObtenerPorFiltros(this.filtro).subscribe(
                data => {
                  data.forEach((a: any)  => { a.seleccionado = false });
                  // console.log(data);
                  this.maestroPreferentes = data;
                  callback({ data: this.maestroPreferentes });
                  this.spinner.hide();
                },
                error => {
                  console.log('Error al obtener los preferentes' + error);
                  this.spinner.hide();
                }
              );
            }
        }else {
          callback({ data: this.maestroPreferentes });
          this.spinner.hide();
        }
      },
      columns: [
        { title: '', data: 'id', width: "4%", orderable: false,
          render: (data, type, row) => {
          return `<div class="checkbox d-inline">
                    <input type="checkbox" name="checkbox-cita" id="cita-${row.id}" ${ row.seleccionado ? 'checked': ''}>
                    <label for="cita-${row.id}" class="cr text-uppercase" style="font-size:8px;">${row.id} - ${row.nombres}</label>
                  </div>`; }
        },
        { title: 'FECHA',   data: 'fechaRegistra', width: "4%",
          render: (data, type, row) => {
          return `<span style="font-size:8px;">${row.fechaRegistra}</span>`; }  },
        // { title : 'PACIENTE', data: 'nombres', width: "20%" },
        {
          title: 'ESTADO', data: 'idEstado', width: "10%", visible: true,
          render: (data, type, row) => {
            switch (row.idEstado) {
              case 1:
                return '<span class="label sm-status theme-bg-red sm">SIN ASIGNAR</span>';
              case 2:
                return '<span class="label sm-status theme-bg-yellow sm f-12">ASIGNADO</span>';
              case 3:
                return '<span class="label sm-status theme-bg-green sm f-12">VISTO</span>';
              case 4:
                return '<span class="label sm-status theme-bg-black sm f-12" style="color: white;">TRABAJADO</span>';
            }
          }
        }
      ],
      rowCallback: (row: Node, data: any | Object, index: number) => {

        $('td', row).off('click');
        $('td', row).on('click', () => {
          this.preferentesSeleccionados = $('.table-cita').DataTable().rows().nodes().$('input:checked');
          this.numPreferentesSeleccionadas = this.preferentesSeleccionados.length;
          this.maestroPreferentes.find(x => x.id == data.id).seleccionado = true;
        });
        return row;
      },
      headerCallback: ( thead, data, start, end, display ) => {
        const checkbox = `<div class="checkbox d-inline" style="margin-left:-13px; margin-bottom: 2px;">
                            <input type="checkbox" name="checkbox-todo" id="chkTodo" ${ this.seleccionTodo ? 'checked': ''}>
                            <label for="chkTodo" class="cr">PREFERENTES</label>
                          </div>`;
        $(thead).find('th').eq(0).html(checkbox);


        $(thead).find('th div input').eq(0).off('click');
        $(thead).find('th div input').eq(0).on('click', (e) => {
          const valueSeleccionar = ($('#chkTodo')[0] as HTMLInputElement).checked;
          this.seleccionarTodasLasCitas(valueSeleccionar);
        });
      },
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
      select: true,
      searching: true,
      bLengthChange: false,
      order: []
    };
  }
  seleccionarTodasLasCitas(valor: boolean): void {
    this.maestroPreferentes.forEach((a: any) => a.seleccionado = valor );
    this.numPreferentesSeleccionadas = this.maestroPreferentes.filter(x => x.seleccionado == true).length
    this.reloadBD = false;
    this.seleccionTodo = valor;
    $('.table-cita').DataTable().ajax.reload();
  }
  distribuirCitas(): void {
    this.preferenteAsignados = [];
    this.preferentesSeleccionados = $('.table-cita').DataTable().rows().nodes().$('input:checked');

    if(this.preferentesSeleccionados.length == 0 ){
      this.utilsService.mostrarToast('Debe seleccionar citas', 'warning');
      return;
    }

    if(this.usuariosSeleccionados.length == 0){
      this.utilsService.mostrarToast('Debe seleccionar usuarios', 'warning');
      return;
    }


    let contadorUsuario = 0 ;
    this.maestroUsuario.forEach((a: any) => a.numPreferentes = 0);

    for(var  i = 0 ; i < this.preferentesSeleccionados.length; i++) {
      const idUsuarioOperador = parseInt(this.usuariosSeleccionados[contadorUsuario].getAttribute('id').split('-')[1], 10);

      const citaAsig = new PreferenteAsignarLista();
      citaAsig.idPreferente = parseInt(this.preferentesSeleccionados[i].getAttribute('id').split('-')[1], 10);
      citaAsig.idUsuarioOperador = idUsuarioOperador;
      citaAsig.idUsuarioRegistra = this.usuarioActual.idUsuario;

      contadorUsuario = (contadorUsuario == this.usuariosSeleccionados.length - 1) ? 0 :  contadorUsuario + 1;
      this.preferenteAsignados.push(citaAsig);
    }

    //Actualizar lista de usuario con citas asignadas
    this.preferenteAsignados.forEach(element => {
      const idUsuarioOperador = element.idUsuarioOperador;
      this.maestroUsuario.find(u => u.idUsuario == idUsuarioOperador).numPreferentes += 1;
    });

    //Actualizar lista de citas con nombre de usuario
    this.preferenteAsignados.forEach(element => {
      const idPreferente = element.idPreferente;
      // console.log(this.maestroPreferentes);
      this.maestroPreferentes.find(u => u.id == idPreferente).asignado = element.usuario ;
    });

    this.reloadBD = false;
    this.asignado = true;
    $('.table-cita').DataTable().ajax.reload();
    $('.table-usuario').DataTable().ajax.reload();

  }
  grabarDistribuirCitas(): void {
    if(this.preferenteAsignados.length == 0){
      this.utilsService.mostrarToast('No hay preferente asignados', 'warning');
      return;
    }

    const model = {
      citasAsignadas: this.preferenteAsignados
    }

    this.sbcAsignarPreferenteLista = this.preferenteService.asignarLista(this.preferenteAsignados).subscribe(
      resultado => {
        if(resultado.status === 201){
          this.modal.close(true);
          //this.utilsService.mostrarToast('Preferente asignados correctamente', 'success');
        }else{
          this.utilsService.mostrarToast('Ocurrio un error', 'error');
          this.modal.close(false);
        }
      },
      error => { console.log(error); this.utilsService.mostrarToast('Ocurrio un error', 'error');this.modal.close(false);}
    );
  }
  cerrarModal(): void {
    this.modal.close();
  }

  get f(): any{
    return this.frmOperadores.controls;
  }
}
