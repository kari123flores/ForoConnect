import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, throwError } from 'rxjs';

export type Rol = 'USUARIO' | 'ADMIN';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  password?: string;
  rol: Rol;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly API_URL = 'http://localhost:8081/api/usuarios';

  private usuarios: Usuario[] = [
    {
      id: 1,
      nombre: 'Kari ForoConnect',
      correo: 'kari@foroconnect.cl',
      password: 'Kari2026!',
      rol: 'USUARIO'
    },
    {
      id: 2,
      nombre: 'Administrador Foro',
      correo: 'admin@foroconnect.cl',
      password: 'Admin2026!',
      rol: 'ADMIN'
    }
  ];

  private usuarioActual: Usuario | null = null;
  private credencialBasic: string | null = null;

  constructor(private http: HttpClient) {}

  // GENERAR CREDENCIAL DE AUTENTICACION
  private generarCredencial(correo: string, password: string): string {
    const bytes = new TextEncoder().encode(`${correo}:${password}`);

    return btoa(
      Array.from(bytes, byte => String.fromCharCode(byte)).join('')
    );
  }

  // CABECERAS DE AUTENTICACION
  obtenerHeaders(): HttpHeaders {
    if (!this.credencialBasic) {
      return new HttpHeaders();
    }

    return new HttpHeaders({
      Authorization: `Basic ${this.credencialBasic}`
    });
  }

  // INICIO DE SESION CON API REST
  iniciarSesionApi(correo: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/login`, {
      correo,
      contrasena: password
    }).pipe(
      tap(respuesta => {
        this.usuarioActual = respuesta.usuario;
        this.credencialBasic = this.generarCredencial(
          respuesta.usuario.correo,
          password
        );
      })
    );
  }

  // REGISTRO DE USUARIOS CON API REST
  registrarUsuarioApi(
    nombre: string,
    correo: string,
    password: string
  ): Observable<any> {
    return this.http.post<any>(this.API_URL, {
      nombre,
      correo,
      contrasena: password
    });
  }

  // ACTUALIZAR PERFIL CON API REST
  actualizarPerfilApi(
    nombre: string,
    correo: string
  ): Observable<Usuario> {

    if (!this.usuarioActual || !this.credencialBasic) {
      return throwError(() => new Error('No hay sesión activa'));
    }

    return this.http.put<Usuario>(
      `${this.API_URL}/perfil`,
      { nombre, correo },
      { headers: this.obtenerHeaders() }
    ).pipe(
      tap(usuario => {
        const credenciales = new TextDecoder().decode(
          Uint8Array.from(
            atob(this.credencialBasic!),
            caracter => caracter.charCodeAt(0)
          )
        );

        const password = credenciales.substring(
          credenciales.indexOf(':') + 1
        );

        this.usuarioActual = usuario;

        this.credencialBasic = this.generarCredencial(
          usuario.correo,
          password
        );
      })
    );
  }

  obtenerUsuarioActual(): Usuario | null {
    return this.usuarioActual;
  }

  estaAutenticado(): boolean {
    return this.usuarioActual !== null;
  }

  esAdmin(): boolean {
    return this.usuarioActual?.rol === 'ADMIN';
  }

  cerrarSesion(): void {
    this.usuarioActual = null;
    this.credencialBasic = null;
  }

  // INICIO DE SESION LOCAL TEMPORAL
  iniciarSesion(correo: string, password: string): boolean {
    const usuario = this.usuarios.find(
      u => u.correo.toLowerCase() === correo.toLowerCase()
        && u.password === password
    );

    if (!usuario) {
      return false;
    }

    this.usuarioActual = usuario;
    this.credencialBasic = null;
    return true;
  }

  // REGISTRO LOCAL TEMPORAL
  registrarUsuario(
    nombre: string,
    correo: string,
    password: string
  ): boolean {
    const existe = this.usuarios.some(
      u => u.correo.toLowerCase() === correo.toLowerCase()
    );

    if (existe) {
      return false;
    }

    const nuevoUsuario: Usuario = {
      id: Math.max(0, ...this.usuarios.map(u => u.id)) + 1,
      nombre,
      correo,
      password,
      rol: 'USUARIO'
    };

    this.usuarios.push(nuevoUsuario);
    return true;
  }

  // ACTUALIZACION LOCAL TEMPORAL
  actualizarPerfil(nombre: string, correo: string): boolean {
    if (!this.usuarioActual) {
      return false;
    }

    const correoOcupado = this.usuarios.some(
      u => u.correo.toLowerCase() === correo.toLowerCase()
        && u.id !== this.usuarioActual?.id
    );

    if (correoOcupado) {
      return false;
    }

    this.usuarioActual.nombre = nombre;
    this.usuarioActual.correo = correo;

    return true;
  }
}