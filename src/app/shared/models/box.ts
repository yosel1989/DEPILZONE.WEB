export class BoxTime{
  index: number;
  minuto: number;
  reserved: boolean;
  hover: boolean;
  selected: boolean;
  start: boolean;
  end: boolean;

  hoverStart: boolean;
  hoverEnd: boolean;

  reservedStart: boolean;
  reservedEnd: boolean;

  selectedStart: boolean;
  selectedEnd: boolean;


  constructor() {
    this.index = 0;
    this.hover = false;
    this.selected = false;
    this.start = false;
    this.end = false;
    this.reserved = false;
    this.hoverStart = false;
    this.hoverEnd = false;
    this.reservedStart = false;
    this.reservedEnd = false;
    this.selectedStart = false;
    this.selectedEnd = false;
  }
}


export class BoxWeek{
  date: Date | null;
  data: any | null;
  constructor() {
    this.date = null;
    this.data = null;
  }
}
