import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { RegistroComponent } from './registro.component';
import { AuthService } from '../../services/auth.service';

describe('RegistroComponent', () => {

  let component: RegistroComponent;
  let fixture: ComponentFixture<RegistroComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {

    authService = jasmine.createSpyObj(
      'AuthService',
      ['registrarUsuarioApi']
    );

    await TestBed.configureTestingModule({
      imports: [RegistroComponent],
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

    fixture = TestBed.createComponent(RegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.registroForm.setValue({
      nombre: 'Usuario Prueba',
      correo: 'prueba@correo.com',
      password: 'Prueba2026!',
      confirmarPassword: 'Prueba2026!'
    });
  }

  it('Debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('Debe iniciar con formulario invalido', () => {
    expect(component.registroForm.invalid).toBeTrue();
    expect(component.registrado).toBeFalse();
  });

  it('Debe validar nombre obligatorio', () => {
    const nombre = component.registroForm.get('nombre');

    nombre?.setValue('');

    expect(nombre?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar nombres demasiado cortos', () => {
    const nombre = component.registroForm.get('nombre');

    nombre?.setValue('AB');

    expect(nombre?.hasError('minlength')).toBeTrue();
  });

  it('Debe validar correo obligatorio', () => {
    const correo = component.registroForm.get('correo');

    correo?.setValue('');

    expect(correo?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar correos invalidos', () => {
    const correo = component.registroForm.get('correo');

    correo?.setValue('correo-invalido');

    expect(correo?.hasError('email')).toBeTrue();
  });

  it('Debe validar contrasena obligatoria', () => {
    const password = component.registroForm.get('password');

    password?.setValue('');

    expect(password?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar contrasenas menores a 8 caracteres', () => {
    const password = component.registroForm.get('password');

    password?.setValue('Ab1!');

    expect(password?.hasError('minlength')).toBeTrue();
  });

  it('Debe rechazar contrasenas mayores a 20 caracteres', () => {
    const password = component.registroForm.get('password');

    password?.setValue('ContrasenaDemasiadoLarga2026!');

    expect(password?.hasError('maxlength')).toBeTrue();
  });

  it('Debe exigir numeros en la contrasena', () => {
    const password = component.registroForm.get('password');

    password?.setValue('Contrasena!');

    expect(password?.hasError('pattern')).toBeTrue();
  });

  it('Debe exigir letras en la contrasena', () => {
    const password = component.registroForm.get('password');

    password?.setValue('12345678!');

    expect(password?.hasError('pattern')).toBeTrue();
  });

  it('Debe exigir caracteres especiales', () => {
    const password = component.registroForm.get('password');

    password?.setValue('Contrasena2026');

    expect(password?.hasError('pattern')).toBeTrue();
  });

  it('Debe exigir confirmacion de contrasena', () => {
    const confirmar = component.registroForm.get(
      'confirmarPassword'
    );

    confirmar?.setValue('');

    expect(confirmar?.hasError('required')).toBeTrue();
  });

  it('Debe rechazar contrasenas diferentes', () => {
    completarFormulario();

    component.registroForm.get('confirmarPassword')
      ?.setValue('Diferente2026!');

    expect(
      component.registroForm.hasError('contrasenasDistintas')
    ).toBeTrue();
  });

  it('Debe aceptar contrasenas iguales', () => {
    completarFormulario();

    expect(
      component.registroForm.hasError('contrasenasDistintas')
    ).toBeFalse();

    expect(component.registroForm.valid).toBeTrue();
  });

  it('Debe impedir registro con formulario invalido', () => {

    component.registrar();

    expect(component.registrado).toBeFalse();

    expect(component.mensaje).toBe(
      'Revisa los datos del formulario.'
    );

    expect(authService.registrarUsuarioApi)
      .not.toHaveBeenCalled();

    expect(component.registroForm.touched).toBeTrue();
  });

  it('Debe registrar un usuario correctamente', () => {

    completarFormulario();

    authService.registrarUsuarioApi.and.returnValue(
      of({
        id: 100,
        nombre: 'Usuario Prueba',
        correo: 'prueba@correo.com',
        rol: 'USUARIO'
      })
    );

    component.registrar();

    expect(authService.registrarUsuarioApi)
      .toHaveBeenCalledWith(
        'Usuario Prueba',
        'prueba@correo.com',
        'Prueba2026!'
      );

    expect(component.registrado).toBeTrue();

    expect(component.mensaje).toBe(
      '¡Cuenta creada correctamente!'
    );

    expect(router.navigate)
      .toHaveBeenCalledWith(['/login']);
  });

  it('Debe normalizar el nombre y correo', () => {

    completarFormulario();

    component.registroForm.get('nombre')
      ?.setValue('  Usuario Prueba  ');

    component.registroForm.get('correo')
      ?.setValue('PRUEBA@CORREO.COM');

    authService.registrarUsuarioApi.and.returnValue(
      of({ id: 100 })
    );

    component.registrar();

    expect(authService.registrarUsuarioApi)
      .toHaveBeenCalledWith(
        'Usuario Prueba',
        'prueba@correo.com',
        'Prueba2026!'
      );
  });

  it('Debe manejar correos duplicados', () => {

    completarFormulario();

    authService.registrarUsuarioApi.and.returnValue(
      throwError(() => ({
        status: 400,
        error: {
          error: 'El correo ya está registrado'
        }
      }))
    );

    component.registrar();

    expect(component.registrado).toBeFalse();

    expect(component.mensaje).toBe(
      'El correo ya está registrado'
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Debe manejar errores de validacion del servidor', () => {

    completarFormulario();

    authService.registrarUsuarioApi.and.returnValue(
      throwError(() => ({
        status: 400
      }))
    );

    component.registrar();

    expect(component.registrado).toBeFalse();

    expect(component.mensaje).toBe(
      'Revisa los datos ingresados.'
    );
  });

  it('Debe manejar errores de conexion', () => {

    completarFormulario();

    authService.registrarUsuarioApi.and.returnValue(
      throwError(() => ({
        status: 500
      }))
    );

    component.registrar();

    expect(component.registrado).toBeFalse();

    expect(component.mensaje).toBe(
      'Error al conectar con el servidor.'
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

});