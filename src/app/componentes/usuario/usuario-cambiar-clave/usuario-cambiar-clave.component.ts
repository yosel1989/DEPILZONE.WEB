import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/shared/services/funciones/utils.service';
import { UsuarioService } from 'src/app/shared/services/usuario.service';
import { ConfirmaClave } from 'src/app/shared/validator/confirma-clave.validator';
@Component({
  selector: 'app-usuario-cambiar-clave',
  templateUrl: './usuario-cambiar-clave.component.html',
  styleUrls: ['./usuario-cambiar-clave.component.scss']
})
export class UsuarioCambiarClaveComponent implements OnInit {
  frmCambiarClave : FormGroup;
  rutaImageSpinner = '<img src="assets/images/logo-animado.gif" />';
  submitted = false;

  constructor(
    private formBuilder: FormBuilder,
    private usuarioService: UsuarioService,
    private utilsService: UtilsService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.inicializarFormulario();
  }
  inicializarFormulario(): void {
    this.frmCambiarClave = this.formBuilder.group(
      {
        claveActual: ['', Validators.required],
        claveNueva: ['', [Validators.required, Validators.minLength(6)]],
        confirmarClave: ['', [Validators.required, Validators.minLength(6)]]
      }, {
        validators: ConfirmaClave('claveNueva', 'confirmarClave')
      }
    );
  }
  get f() { return this.frmCambiarClave.controls; }
  btnCambiarClave(): void {
    this.submitted = true;

    if(this.frmCambiarClave.invalid) {
      return;
    }

    const model = {
      idUsuario: this.usuarioService.UsuarioActual.idUsuario,
      claveActual: this.frmCambiarClave.controls.claveActual.value,
      claveNueva: this.frmCambiarClave.controls.claveNueva.value,
    };

    this.usuarioService.cambiarClave(model).subscribe(
      resultado => {
        if(resultado.exito) {
          this.utilsService.mostrarToast(resultado.mensaje, 'success');
          this.router.navigate(['Inicio']);
        } else {
          this.utilsService.mostrarToast(resultado.mensaje, 'error');
        }
      },
      error => {
        console.log('Error al actualizar la clave');
      }
    );
  }
}
