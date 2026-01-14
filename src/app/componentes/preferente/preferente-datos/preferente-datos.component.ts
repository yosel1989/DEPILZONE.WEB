import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PreferenteTelefonosComponent } from '../preferente-telefonos/preferente-telefonos.component';
import { PreferenteZonaCorporalComponent } from '../preferente-zona-corporal/preferente-zona-corporal.component';
import { PreferenteUbigeoComponent, Direccion } from '../preferente-ubigeo/preferente-ubigeo.component';
import { PreferenteObservacionComponent } from '../preferente-observacion/preferente-observacion.component';
import { MaestroPreferente } from '../preferente.models';
import { PreferenteService } from 'src/app/shared/services/preferente.service';
import { UtilsService } from 'src/app/shared/services/funciones/utils.service';
import { UsuarioService } from 'src/app/shared/services/usuario.service';
import { Usuario } from 'src/app/shared/models/usuario';
import { NgxSpinnerService } from 'ngx-spinner';
import { TipoPerfil } from 'src/app/shared/enumeracion/enums';

@Component({
  selector: 'app-preferente-datos',
  templateUrl: './preferente-datos.component.html',
  styleUrls: ['./preferente-datos.component.scss'],
})
export class PreferenteDatosComponent implements OnInit {
  @ViewChild(PreferenteTelefonosComponent, {static: false}) preferenteTelefonosComponent: PreferenteTelefonosComponent;
  @ViewChild(PreferenteZonaCorporalComponent, {static: false}) preferenteZonaCorporalComponent: PreferenteZonaCorporalComponent;
  @ViewChild(PreferenteObservacionComponent, {static: false}) preferenteObservacionComponent: PreferenteObservacionComponent;

  @Input() idPerfil: number;
  @Input() listaMaestra: MaestroPreferente;
  @Input() id: number;
  @Input() modal: NgbModalRef;

  @Output() eventPreferenteListar: EventEmitter<boolean> = new EventEmitter<boolean>();

  modalUbigeoRef: NgbModalRef;

  modalPreferenteClienteRef: NgbModalRef;
  frmPreferenteDatos: FormGroup;
  modalUbigeoActual: string;
  closeResult: string;
  submitted = false;
  settings: any = {};
  accion: string;
  listaZonaCorporalDetalle: any = [];
  listaNumerosDetalle: any = [];
  listaObservacionesDetalle: any = [];
  direccionDetalle: Direccion;
  txtTelMascaraInput = 'Sin número telefónico';
  txtZonCorporalMascaraInput = 'Sin zona corporal';
  txtUbicacionMascaraInput = 'Sin ubicación';
  usuarioActual: Usuario;

  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';

  constructor(
    private formBuilder: FormBuilder,
    private preferenteService: PreferenteService,
    private utilsService: UtilsService,
    private usuarioService: UsuarioService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    this.inicializarFormulario();

    if (this.id > 0){
        this.accion = 'Editar';
        this.limpiarFormulario();
        this.preferenteBuscar();
    } else {
      this.limpiarFormulario();
      this.accion = 'Nuevo';
      // Nuevo - setear estado como no asignado
      this.onSelectTeleoperador(0);
    }
  }
  inicializarFormulario(): void {
    this.frmPreferenteDatos = this.formBuilder.group({
      preId: [''],
      preNombres: ['', [Validators.required, Validators.maxLength(50)]],
      preApellidos: ['', [Validators.maxLength(50)]],
      preEmail: ['', [Validators.email, Validators.maxLength(50)]],
      preNumeros: [this.txtTelMascaraInput],
      preIdComentario: [''],
      preIdEstado: [''],
      preDireccion: [this.txtUbicacionMascaraInput],
      preIdMedioContacto: ['', Validators.required],
      prePromocion: [''],
      preZonasCorporal: [this.txtZonCorporalMascaraInput],
      preIdTeleoperadorAsignado: [''],
      preObservacion: [''],
      chips: [this.listaZonaCorporalDetalle]
    });

    this.frmPreferenteDatos.get('preIdEstado').disable();
    if (this.usuarioActual.idperfil === TipoPerfil.OPERADOR){
      this.frmPreferenteDatos.get('preIdEstado').enable();
    }
    this.frmPreferenteDatos.get('preNumeros').disable();
    this.frmPreferenteDatos.get('preZonasCorporal').disable();
    this.frmPreferenteDatos.get('preObservacion').disable();
    this.frmPreferenteDatos.get('preDireccion').disable();
    if (this.usuarioActual.idperfil === TipoPerfil.OPERADOR){
      this.frmPreferenteDatos.get('preNombres').disable();
      this.frmPreferenteDatos.get('preApellidos').disable();
      this.frmPreferenteDatos.get('preEmail').disable();
      this.frmPreferenteDatos.get('preIdMedioContacto').disable();
      this.frmPreferenteDatos.get('prePromocion').disable();
      this.frmPreferenteDatos.get('preIdTeleoperadorAsignado').disable();
    }
  }
  preferenteGrabar(): void {
    this.spinner.show();

    if (this.frmPreferenteDatos.invalid){
      this.utilsService.mostrarToast('Datos incompletos!!!', 'info');
      this.spinner.hide();
      return;
    }
    if (this.id > 0 ){
      // EDITAR
      this.preferenteService.preferenteModificar(this.preferente).subscribe(
        resultado => {
          if(resultado.exito) {
            Swal.fire(resultado.mensaje).then(resultado => {  this.eventPreferenteListar.emit(true); });
            this.cerrarModal();
          } else {
            this.utilsService.mostrarToast(resultado.mensaje + ': ' + resultado.errorDetalle, 'error');
          }
          this.spinner.hide();
        },
        error => {
          console.log('Error al actualizar el preferente', error);
          this.spinner.hide();
        }
      );
    } else {
      // NUEVO
      this.preferenteService.preferenteGrabar(this.preferente).subscribe(
        resultado => {
          if(resultado.exito) {
            Swal.fire(resultado.mensaje).then(resultado => { this.eventPreferenteListar.emit(true); });
            this.cerrarModal();
          } else {
            this.utilsService.mostrarToast(resultado.mensaje + ': ' + resultado.errorDetalle, 'error');
          }
          this.spinner.hide();
        },
        error => {
          console.log('Error al registrar el preferente', error);
          this.spinner.hide();
        }
      );
    }

  }
  preferenteBuscar(): void {
    this.spinner.show();
    this.preferenteService.preferenteObtenerPorId(this.id, this.usuarioActual.idUsuario).subscribe(
      resultado => {
        const datosPreferente = resultado;

        this.setTelefono(this.concatenarNumerosTelefonicos(datosPreferente.preferenteTelefono));
        this.concatenarZonasCorporales(datosPreferente.preferenteZonaCorporal);

        this.listaObservacionesDetalle = datosPreferente.preferenteObservacion;
        if (this.listaObservacionesDetalle === null) { this.listaObservacionesDetalle = []; }
        this.setObservacion(this.listaObservacionesDetalle);

        this.direccionDetalle.solodireccion = datosPreferente.direccion;
        this.direccionDetalle.idDistrito = datosPreferente.idUbicacion;
        this.direccionDetalle.idProvincia = datosPreferente.idUbicacion.substring(2, 4);
        this.direccionDetalle.idDepartamento = datosPreferente.idUbicacion.substring(0, 2);
        this.direccionDetalle.distrito = datosPreferente.distrito;
        this.direccionDetalle.provincia = datosPreferente.provincia;
        this.direccionDetalle.departamento = datosPreferente.departamento;
        this.direccionDetalle.cadenadireccion = datosPreferente.direccion + ' ' + datosPreferente.distrito + ' ' + datosPreferente.provincia + ' ' + datosPreferente.departamento;
        this.setDireccion(this.direccionDetalle);

        this.frmPreferenteDatos.patchValue({
          preId: datosPreferente.id,
          preNombres: datosPreferente.nombres,
          preApellidos: datosPreferente.apellidos,
          preEmail: datosPreferente.email,
          preIdComentario: datosPreferente.idComentario == null ? '' : datosPreferente.idComentario,
          preIdMedioContacto: datosPreferente.idMedioContacto,
          prePromocion: datosPreferente.promocion,
          preIdTeleoperadorAsignado: datosPreferente.idTeleoperador == null ? '' : datosPreferente.idTeleoperador,
          preIdEstado: datosPreferente.idEstado
        });

        if (datosPreferente.idEstado === 3 || datosPreferente.idEstado === 4 ){
          this.frmPreferenteDatos.get('preIdTeleoperadorAsignado').disable();
        }

        this.spinner.hide();
      },
      error => {
        this.spinner.hide();
      }
    );
  }
  concatenarNumerosTelefonicos(listaNumerosDetalle): string {
    if (listaNumerosDetalle == null){ return '   Sin número telefónico'; }
    this.listaNumerosDetalle = listaNumerosDetalle;
    let cadenNumerosTelefonicos = '';
    if (this.listaNumerosDetalle.length === 0){
      cadenNumerosTelefonicos = '   Sin número telefónico';
    } else {
      for (let i = 0; i < this.listaNumerosDetalle.length; i++) {
        cadenNumerosTelefonicos = cadenNumerosTelefonicos + ' - ' + this.listaNumerosDetalle[i].numero;
      }
    }
    return cadenNumerosTelefonicos.substring(3);
  }
  concatenarZonasCorporales(listaZonaCorporalDetalle): string {
    if (listaZonaCorporalDetalle == null){ return '   Sin zona corporal'; }
    this.listaZonaCorporalDetalle = listaZonaCorporalDetalle;
    let cadenaZonasCorporales = '';
    if (this.listaZonaCorporalDetalle.length === 0){
      cadenaZonasCorporales = '   Sin zona corporal';
    } else {
      for (let i = 0; i < this.listaZonaCorporalDetalle.length; i++) {
        cadenaZonasCorporales = cadenaZonasCorporales + ' - ' + this.listaZonaCorporalDetalle[i].descripcion;
      }
    }
    this.frmPreferenteDatos.patchValue({ preZonasCorporal: cadenaZonasCorporales.substring(3) });
  }
  onSelectTeleoperador(idTeleoperador: number): void{
       const idEstado = (idTeleoperador > 0 ) ? 2 : 1;
       this.frmPreferenteDatos.controls.preIdEstado.setValue(idEstado);
  }
  get preferente(): any{
    const idComentario = this.frmPreferenteDatos.controls.preIdComentario.value === ''
                          ? null
                          : parseInt(this.frmPreferenteDatos.controls.preIdComentario.value, 10);

    const preferenteObservacion = this.listaObservacionesDetalle.filter(f => f.id === 0);
    const idTeleoperador = parseInt(this.frmPreferenteDatos.controls.preIdTeleoperadorAsignado.value, 10);
    const idEstado = parseInt(this.frmPreferenteDatos.controls.preIdEstado.value, 0);
    const model = {
      id: this.id,
      nombres: this.frmPreferenteDatos.controls.preNombres.value,
      apellidos: this.frmPreferenteDatos.controls.preApellidos.value,
      email: this.frmPreferenteDatos.controls.preEmail.value,
      promocion: this.frmPreferenteDatos.controls.prePromocion.value,
      idUbicacion: this.direccionDetalle.idDistrito,
      direccion: this.direccionDetalle.solodireccion,
      idTeleoperador,
      idComentario,
      idEstado,
      idMedioContacto: parseInt(this.frmPreferenteDatos.controls.preIdMedioContacto.value, 10),
      otroMedioContacto: '',
      usuarioRegistra: this.usuarioActual.nombre,
      usuarioEdita: this.usuarioActual.nombre,
      preferenteTelefono: this.listaNumerosDetalle ,
      preferenteZonaCorporal: this.listaZonaCorporalDetalle,
      preferenteObservacion
      };
    return model;
  }
  get f(): any{ return this.frmPreferenteDatos.controls; }
  setDireccion(dir: Direccion): void {
    this.direccionDetalle = dir;
    this.frmPreferenteDatos.patchValue({ preDireccion: dir.cadenadireccion });
  }
  setTelefono(cadenaTelefonos: string): void{
    this.frmPreferenteDatos.patchValue({ preNumeros: cadenaTelefonos });
  }
  setObservacion(listaObservaciones: any[]): void{
    this.listaObservacionesDetalle = listaObservaciones;
    if (this.listaObservacionesDetalle != null) {
       if (this.listaObservacionesDetalle.length > 0 ){
         this.frmPreferenteDatos.patchValue({
           preObservacion: this.listaObservacionesDetalle.slice().reverse()[0].observacion
         });
       }
    }
  }
  cerrarModal(): void {
    this.modal.close();
  }
  abrirPreferenteCliente(modal: any): void {
    this.modalPreferenteClienteRef = this.utilsService.abrirModal(modal, 'lg');
  }
  abrirModalTelefono(): void{
    this.preferenteTelefonosComponent.abrirModal(); }
  abrirModalZonaCorporal(): void{
    this.preferenteZonaCorporalComponent.abrirModal(this.listaMaestra.zonasCorporales); }
  abrirModalUbigeo(modal): void{
    this.modalUbigeoRef = this.utilsService.abrirModal(modal, 'xl');
  }
  abrirModalComentario(): void{
    this.preferenteObservacionComponent.abrirModal(this.id); }
  aceptarTelefono(): void {
    this.frmPreferenteDatos.patchValue({ preNumeros : this.txtTelMascaraInput }); }
  limpiarFormulario(): void{
    this.listaZonaCorporalDetalle = [];
    this.listaNumerosDetalle = [];
    this.listaObservacionesDetalle = [];
    this.direccionDetalle = new Direccion();
    this.direccionDetalle.solodireccion = '';
    this.txtTelMascaraInput = '';
    this.txtUbicacionMascaraInput = '';
    this.txtZonCorporalMascaraInput = '';
    this.frmPreferenteDatos.patchValue({
      preId: 0,
      preNombres: '',
      preApellidos: '',
      preEmail: '',
      preNumeros: this.txtTelMascaraInput,
      preIdComentario: '',
      preDireccion: this.txtUbicacionMascaraInput,
      preIdMedioContacto: '',
      prePromocion: '',
      preZonasCorporal: this.txtZonCorporalMascaraInput,
      preIdTeleoperadorAsignado: '',
      preObservacion: ''
    });
  }
}
