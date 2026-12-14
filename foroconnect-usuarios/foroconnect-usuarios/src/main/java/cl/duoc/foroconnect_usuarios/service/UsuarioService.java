package cl.duoc.foroconnect_usuarios.service;

import cl.duoc.foroconnect_usuarios.model.Usuario;
import cl.duoc.foroconnect_usuarios.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository repository,
            PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listar() {
        return repository.findAll();
    }

    public Usuario buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"
                    )
                );
    }

    public Usuario guardar(Usuario usuario) {

        if (repository.findByCorreo(usuario.getCorreo()).isPresent()) {
            throw new IllegalArgumentException(
                "El correo ya está registrado"
            );
        }

        usuario.setId(null);
        usuario.setRol("USUARIO");

        usuario.setContrasena(
            passwordEncoder.encode(usuario.getContrasena())
        );

        return repository.save(usuario);
    }

    public Usuario actualizar(Long id, Usuario datos) {
        Usuario usuario = buscarPorId(id);

        usuario.setNombre(datos.getNombre());
        usuario.setCorreo(datos.getCorreo());

        return repository.save(usuario);
    }

    // ACTUALIZAR PERFIL PROPIO
    public Usuario actualizarPerfil(String correoActual, Usuario datos) {

        Usuario usuario = repository.findByCorreo(correoActual)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Usuario no encontrado"
                    )
                );

        if (datos.getNombre() == null ||
                datos.getNombre().trim().length() < 3) {
            throw new IllegalArgumentException(
                "Nombre inválido"
            );
        }

        if (datos.getCorreo() == null ||
                !datos.getCorreo().trim().matches(
                    "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                )) {
            throw new IllegalArgumentException(
                "Correo inválido"
            );
        }

        String nuevoCorreo = datos.getCorreo()
                .trim()
                .toLowerCase(java.util.Locale.ROOT);

        repository.findByCorreo(nuevoCorreo)
                .ifPresent(existente -> {
                    if (!existente.getId().equals(usuario.getId())) {
                        throw new IllegalArgumentException(
                            "El correo ya está registrado"
                        );
                    }
                });

        usuario.setNombre(datos.getNombre().trim());
        usuario.setCorreo(nuevoCorreo);

        return repository.save(usuario);
    }

    public void eliminar(Long id) {
        Usuario usuario = buscarPorId(id);
        repository.delete(usuario);
    }

    // INICIO DE SESION
    public Usuario iniciarSesion(String correo, String contrasena) {

        if (correo == null || contrasena == null) {
            throw new IllegalArgumentException(
                "Credenciales incorrectas"
            );
        }

        Usuario usuario = repository.findByCorreo(correo)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Credenciales incorrectas"
                    )
                );

        if (!passwordEncoder.matches(
                contrasena, usuario.getContrasena())) {

            throw new IllegalArgumentException(
                "Credenciales incorrectas"
            );
        }

        return usuario;
    }
}