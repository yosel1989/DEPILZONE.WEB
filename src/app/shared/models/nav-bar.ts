export class NavBarOption{
  text!: string;
  type: 'button' | 'dropdown' = 'button';
  class: string = 'btn btn-primary';
  disabled!: any;
  icon: string | null = null;
  iconType: string | null = null;
  visible: boolean;
  onClick: () => void;
  items: NavBarOption[] = [];
  constructor() {
  }
}
