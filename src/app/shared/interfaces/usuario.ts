export interface User {
  id: number;
  name: string;
  username: string;
  rol: {
    id: number;
    name: string;
  }
  photo: string;
  menu: {};
  sede: {
    id: string;
    name: string;
  }
}
