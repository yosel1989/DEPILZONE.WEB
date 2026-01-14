import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/shared/services/account.service';
import Swal from 'sweetalert2';
import { AlertService } from '../../shared/services/alert.service';
import { Router } from '@angular/router';
import {AuthService} from "../../shared/services/auth.service";
import {User} from "../../shared/interfaces/usuario";

@Component({ templateUrl: 'login.component.html' })
export class LoginComponent implements OnInit {
    form: FormGroup;
    loading = false;
    submitted = false;

    constructor(
        private formBuilder: FormBuilder,
        private accountService: AccountService,
        private authService: AuthService,
        private alertService: AlertService,
        private router: Router
    ) { }

    ngOnInit(): void{
        this.form = this.formBuilder.group({
            username: ['', Validators.required],
            password: ['', Validators.required]
        });

        // localStorage.removeItem('usersKey');
    }

    get f(): any { return this.form.controls; }
    datosUsuario: any;
    onSubmit(): void {
        this.submitted = true;
        this.alertService.clear();
        if (this.form.invalid) {
            return;
        }
        this.loading = true;

        const model = {
            usuario: this.f.username.value,
            password: this.f.password.value
        };

        this.accountService.login(model).subscribe(
            resultado => {
                this.datosUsuario = resultado;
                if (this.datosUsuario.exito){
                    // this.utilsService.mostrarToast('Bienvenido a Clinic 2.0, iniciando sistema....', 'success').then((result) => {
                        const data = this.datosUsuario.response;
                        const users = {
                            idUsuario: this.datosUsuario.response.idUsuario,
                            nombre: this.datosUsuario.response.nombre,
                            usuario: this.datosUsuario.response.usuario,
                            perfil: this.datosUsuario.response.perfil,
                            idPerfil: this.datosUsuario.response.idPerfil,
                            genero: this.datosUsuario.response.genero,
                            foto: this.datosUsuario.response.foto,
                            menu: this.datosUsuario.response.menu,
                            idSede: this.datosUsuario.response.idSede,
                            sede: this.datosUsuario.response.sede
                        };

                        const usuario : User = {
                          id: data.idUsuario,
                          name: data.nombre,
                          username: data.usuario,
                          rol: {
                            id: data.idPerfil,
                            name: data.perfil
                          },
                          photo: data.foto,
                          menu: data.menu,
                          sede: {
                            id: data.idSede,
                            name: data.sede
                          }
                        };

                        localStorage.setItem('usersKey', JSON.stringify(users));
                        // window.location.reload();
                        this.authService.login(usuario);
                    // }).catch((err) => {

                    // });;
                }else{
                    localStorage.clear();
                    Swal.fire('Error', this.datosUsuario.mensaje , 'error');
                    this.loading = false;
                }

            },
            error => {
                Swal.fire('POST call in error', error , 'error');
            },
            () => {
                console.log('The POST observable is now completed.');
            }
        );
    }
}
