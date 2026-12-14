import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';

describe('LoginComponent', () => {

  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {

    authService = jasmine.createSpyObj(
      'AuthService',
      ['iniciarSesionApi']
    );

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authService
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.loginForm.setValue({
      correo: 'invitado@foroconnect.cl',
      password: 'ForoDemo2026!'
    });
  }

  it('Debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('Debe iniciar con el formulario vacio', () => {
    expect(component.loginForm.value).toEqual({
      correo: '',
      password: ''
    });

    expect(component.loginForm.invalid).toBeTrue();
  });

  it('Debe validar el correo obligatorio', () => {
    const correo = component.loginForm.get('correo');

    correo?.setValue('');

    expect(correo?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar un correo invalido', () => {
    const correo = component.loginForm.get('correo');

    correo?.setValue('correo-invalido');

    expect(correo?.hasError('email')).toBeTrue();
  });

  it('Debe validar la contrasena obligatoria', () => {
    const password = component.loginForm.get('password');

    password?.setValue('');

    expect(password?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar contrasenas menores a 8 caracteres', () => {
    const password = component.loginForm.get('password');

    password?.setValue('123');

    expect(password?.hasError('minlength')).toBeTrue();
  });

  it('Debe aceptar un formulario valido', () => {
    completarFormulario();

    expect(component.loginForm.valid).toBeTrue();
  });

  it('Debe impedir iniciar sesion con datos invalidos', () => {

    component.iniciarSesion();

    expect(component.mensaje).toBe(
      'Por favor, revisa los datos ingresados.'
    );

    expect(authService.iniciarSesionApi)
      .not.toHaveBeenCalled();

    expect(component.loginForm.touched).toBeTrue();
  });

  it('Debe iniciar sesion correctamente', () => {

    completarFormulario();

    authService.iniciarSesionApi.and.returnValue(
      of({
        mensaje: 'Inicio de sesion exitoso',
        usuario: {
          id: 41,
          nombre: 'Usuario Invitado',
          correo: 'invitado@foroconnect.cl',
          rol: 'USUARIO'
        }
      })
    );

    component.iniciarSesion();

    expect(authService.iniciarSesionApi)
      .toHaveBeenCalledWith(
        'invitado@foroconnect.cl',
        'ForoDemo2026!'
      );

    expect(component.mensaje).toBe('');

    expect(router.navigate)
      .toHaveBeenCalledWith(['/foro']);
  });

  it('Debe mostrar error cuando las credenciales son incorrectas', () => {

    completarFormulario();

    authService.iniciarSesionApi.and.returnValue(
      throwError(() => ({ status: 401 }))
    );

    component.iniciarSesion();

    expect(component.mensaje).toBe(
      'Correo o contraseña incorrectos.'
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Debe manejar errores de conexion con el servidor', () => {

    completarFormulario();

    authService.iniciarSesionApi.and.returnValue(
      throwError(() => ({ status: 500 }))
    );

    component.iniciarSesion();

    expect(component.mensaje).toBe(
      'Error al conectar con el servidor.'
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

});