import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PrincipalDefaultRoutingModule } from '../default/principaldefault-routing.module';
import { PrincipalDefaultComponent  } from '../default/principaldefault.component';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { NgxSpinnerModule } from 'ngx-spinner';

@NgModule({
  imports: [
    CommonModule,
    PrincipalDefaultRoutingModule,
    SharedModule,
    NgxSpinnerModule
  ],
  declarations: [PrincipalDefaultComponent ],
  exports: [PrincipalDefaultComponent],
  providers: [],
  bootstrap: [PrincipalDefaultComponent]
})
export class PrincipalDefaultModule { }
