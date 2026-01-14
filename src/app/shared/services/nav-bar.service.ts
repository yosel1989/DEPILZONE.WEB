import { Injectable } from '@angular/core';
import {BehaviorSubject, Subject} from "rxjs";
import {NavBarOption} from "../models/nav-bar";
import {Observable} from "rxjs/Observable";

@Injectable({ providedIn: 'root' })
export class NavBarService {
  _navbarOptions = new BehaviorSubject<NavBarOption[]>([]);
  _showNavBarTop = new BehaviorSubject<boolean>(false);

    constructor(

    ) {
    }

    getShowNavBarTop(): Observable<boolean> {
      return this._showNavBarTop.asObservable();
    }

    setShowNavBarTop(value: boolean) {
      this._showNavBarTop.next(value);
    }

    setNavbarOptions(value: NavBarOption[]) {
      this._navbarOptions.next(value);
    }
}
