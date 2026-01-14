import { Component, OnInit } from '@angular/core';
import {NavBarOption} from "../../../shared/models/nav-bar";
import {NavBarService} from "../../../shared/services/nav-bar.service";

@Component({
  selector: 'app-nav-bar-top',
  templateUrl: './nav-bar-top.component.html',
  styleUrls: ['./nav-bar-top.component.scss']
})

export class NavBarTopComponent implements OnInit {

  options: NavBarOption[] = [];

  constructor(
    private navBarService: NavBarService
  ) { }

  ngOnInit(): void {
    this.navBarService._navbarOptions.subscribe((res: NavBarOption[]) => {
      this.options = res;
    });
  }

}
