import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {

  let service: AuthService;
  let httpMock: HttpTestingController;

  const API = 'http://localhost:8081/api/usuarios';

  const usuarioDemo = {
    id: 61,
    nombre: 'Administrador ForoConnect',
    correo: 'admin.demo@foroconnect.cl',
    rol: 'ADMIN' as const
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function iniciarSesionDemo(): void {
    service.iniciarSesionApi(
      usuarioDemo.correo,
      'AdminDemo2026!'
    ).subscribe();

    const req = httpMock.expectOne(`${API}/login`);

    req.flush({
      mensaje: 'Inicio de sesion exitoso',
      usuario: usuarioDemo
    });
  }

  it('Debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('Debe iniciar sin usuario autenticado', () => {
    expect(service.estaAutenticado()).toBeFalse();
    expect(service.obtenerUsuarioActual()).toBeNull();
    expect(service.esAdmin()).toBeFalse();
  });

  it('Debe iniciar sesion mediante la API', () => {
    iniciarSesionDemo();

    expect(service.estaAutenticado()).toBeTrue();
    expect(service.obtenerUsuarioActual()).toEqual(usuarioDemo);
  });

  it('Debe enviar las credenciales correctamente', () => {
    service.iniciarSesionApi(
      usuarioDemo.correo,
      'AdminDemo2026!'
    ).subscribe();

    const req = httpMock.expectOne(`${API}/login`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      correo: usuarioDemo.correo,
      contrasena: 'AdminDemo2026!'
    });

    req.flush({ usuario: usuarioDemo });
  });

  it('Debe reconocer el rol ADMIN', () => {
    iniciarSesionDemo();

    expect(service.esAdmin()).toBeTrue();
  });

  it('Debe reconocer el rol USUARIO', () => {
    service.iniciarSesionApi(
      'invitado@foroconnect.cl',
      'ForoDemo2026!'
    ).subscribe();

    const req = httpMock.expectOne(`${API}/login`);

    req.flush({
      usuario: {
        id: 41,
        nombre: 'Usuario Invitado',
        correo: 'invitado@foroconnect.cl',
        rol: 'USUARIO'
      }
    });

    expect(service.estaAutenticado()).toBeTrue();
    expect(service.esAdmin()).toBeFalse();
  });

  it('Debe rechazar credenciales incorrectas', () => {
    service.iniciarSesionApi(
      'incorrecto@correo.com',
      'Incorrecta2026!'
    ).subscribe({
      next: () => fail('No deberia iniciar sesion'),
      error: error => {
        expect(error.status).toBe(401);
      }
    });

    const req = httpMock.expectOne(`${API}/login`);

    req.flush(
      { error: 'Credenciales incorrectas' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(service.estaAutenticado()).toBeFalse();
  });

  it('Debe generar cabeceras de autenticacion', () => {
    iniciarSesionDemo();

    const headers = service.obtenerHeaders();

    expect(headers.get('Authorization')).toBe(
      'Basic ' + btoa(
        `${usuarioDemo.correo}:AdminDemo2026!`
      )
    );
  });

  it('No debe enviar credenciales sin sesion', () => {
    expect(
      service.obtenerHeaders().has('Authorization')
    ).toBeFalse();
  });

  it('Debe cerrar sesion correctamente', () => {
    iniciarSesionDemo();

    service.cerrarSesion();

    expect(service.estaAutenticado()).toBeFalse();
    expect(service.obtenerUsuarioActual()).toBeNull();
    expect(service.esAdmin()).toBeFalse();
    expect(
      service.obtenerHeaders().has('Authorization')
    ).toBeFalse();
  });

  it('Debe registrar un usuario mediante la API', () => {
    service.registrarUsuarioApi(
      'Usuario Prueba',
      'prueba@correo.com',
      'Prueba2026!'
    ).subscribe(usuario => {
      expect(usuario.nombre).toBe('Usuario Prueba');
    });

    const req = httpMock.expectOne(API);

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      nombre: 'Usuario Prueba',
      correo: 'prueba@correo.com',
      contrasena: 'Prueba2026!'
    });

    req.flush({
      id: 100,
      nombre: 'Usuario Prueba',
      correo: 'prueba@correo.com',
      rol: 'USUARIO'
    });
  });

  it('Debe actualizar el perfil mediante la API', () => {
    iniciarSesionDemo();

    const actualizado = {
      ...usuarioDemo,
      nombre: 'Administrador Actualizado',
      correo: 'nuevo@foroconnect.cl'
    };

    service.actualizarPerfilApi(
      actualizado.nombre,
      actualizado.correo
    ).subscribe(usuario => {
      expect(usuario).toEqual(actualizado);
    });

    const req = httpMock.expectOne(`${API}/perfil`);

    expect(req.request.method).toBe('PUT');

    expect(req.request.body).toEqual({
      nombre: actualizado.nombre,
      correo: actualizado.correo
    });

    expect(
      req.request.headers.has('Authorization')
    ).toBeTrue();

    req.flush(actualizado);

    expect(
      service.obtenerUsuarioActual()
    ).toEqual(actualizado);

    expect(
      service.obtenerHeaders().get('Authorization')
    ).toBe(
      'Basic ' + btoa(
        `${actualizado.correo}:AdminDemo2026!`
      )
    );
  });

  it('Debe impedir actualizar perfil sin sesion', () => {
    service.actualizarPerfilApi(
      'Nuevo Nombre',
      'nuevo@correo.com'
    ).subscribe({
      next: () => fail('No deberia actualizar'),
      error: error => {
        expect(error.message).toBe('No hay sesión activa');
      }
    });

    httpMock.expectNone(`${API}/perfil`);
  });
});