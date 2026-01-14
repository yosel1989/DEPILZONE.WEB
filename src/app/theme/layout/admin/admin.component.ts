import {AfterViewInit, Component, OnInit} from '@angular/core';
import {DattaConfig} from '../../../app-config';
import {Location} from '@angular/common';
import { User } from 'src/app/shared/models/user';
import { UsuarioService } from '../../../shared/services/usuario.service';
import { Usuario } from 'src/app/shared/models/usuario';
import { environment } from '../../../../environments/environment';
import {NavBarService} from "../../../shared/services/nav-bar.service";

declare var $: any;

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit, AfterViewInit {
  user: User;
  public dattaConfig: any;
  public navCollapsed: boolean;
  public navCollapsedMob: boolean;
  public windowWidth: number;
  usuarioActual: Usuario;

  showNavBarTop: boolean = false;
  constructor(
    private location: Location,
    private usuarioService: UsuarioService,
    private navBarService: NavBarService
  ) {

    this.dattaConfig = DattaConfig.config;

    let current_url = this.location.path();
    if (this.location['_baseHref']) {
      current_url = this.location['_baseHref'] + this.location.path();
    }

    if (current_url === this.location['_baseHref'] + '/layout/collapse-menu' || current_url === this.location['_baseHref'] + '/layout/box') {
      this.dattaConfig['collapse-menu'] = true;
    }

    this.windowWidth = window.innerWidth;
    this.navCollapsed = (this.windowWidth >= 992) ? this.dattaConfig['collapse-menu'] : false;
    this.navCollapsedMob = false;

    this.navBarService._showNavBarTop.subscribe((res: boolean) => {
      this.showNavBarTop = res;
    });
  }

  ngOnInit() {
    this.usuarioActual = this.usuarioService.UsuarioActual;
    $('.pcoded-main-container').css('background-image', `url(${environment.imagenEntorno})`);
    $('body').css('background', environment.colorFondo);
  }

  ngAfterViewInit(): void {
  }

  navMobClick() {
    if (this.navCollapsedMob && !(document.querySelector('app-navigation.pcoded-navbar').classList.contains('mob-open'))) {
      this.navCollapsedMob = !this.navCollapsedMob;
      setTimeout(() => {
        this.navCollapsedMob = !this.navCollapsedMob;
      }, 100);
    } else {
      this.navCollapsedMob = !this.navCollapsedMob;
    }
  }

}
