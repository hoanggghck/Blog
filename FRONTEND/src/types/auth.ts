export interface LoginType {
  email: string;
  password: string;
}

export interface GoogleLoginType {
  idToken: string;
}

export interface RegisterType {
  username: string;
  email: string
  password: string;
}

export interface LoginResponseType {
  accessToken: string;
}
